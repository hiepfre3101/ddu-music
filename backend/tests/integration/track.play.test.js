const request = require('supertest');
const { createApp } = require('../../src/app');
const prisma = require('../../src/repositories/prismaClient');
const { seedDatabase } = require('../../prisma/seed');
const { bearer, tokenForEmail } = require('../helpers/auth');

const app = createApp();
let trackIds;
let userIds;
let tokens;

const THIRTY_ONE_MINUTES_MS = 31 * 60 * 1000;

function postPlay(id, { token, ip } = {}) {
  const req = request(app).post(`/api/v1/tracks/${id}/plays`);
  if (token) req.set('Authorization', bearer(token));
  if (ip) req.set('X-Forwarded-For', ip);
  return req;
}

async function playCountOf(id) {
  const track = await prisma.track.findUniqueOrThrow({ where: { id } });
  return track.playCount;
}

beforeAll(async () => {
  ({ trackIds, userIds } = await seedDatabase(prisma));
  tokens = {
    follower: await tokenForEmail('follower@ddu.test'),
    member1: await tokenForEmail('member1@ddu.test'),
    member2: await tokenForEmail('member2@ddu.test'),
  };
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('FR-N2-03 Đếm lượt nghe — POST /api/v1/tracks/:id/plays', () => {
  it('TC-UC-N2-03-06 người dùng nghe đủ 10 giây → cộng 1 lượt, lưu play_event theo user', async () => {
    const before = await playCountOf(trackIds.t02);

    const res = await postPlay(trackIds.t02, { token: tokens.follower });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ counted: true, playCount: before + 1 });
    expect(await playCountOf(trackIds.t02)).toBe(before + 1);
    const events = await prisma.playEvent.findMany({ where: { trackId: trackIds.t02 } });
    expect(events).toEqual([expect.objectContaining({ userId: userIds.follower, ipHash: null })]);
  });

  it('TC-UC-N2-03-07 lượt nghe thứ hai trong vòng 30 phút không được cộng', async () => {
    const before = await playCountOf(trackIds.t02);

    const res = await postPlay(trackIds.t02, { token: tokens.follower });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ counted: false, playCount: before });
    expect(await playCountOf(trackIds.t02)).toBe(before);
  });

  it('TC-UC-N2-03-08 người dùng khác nghe cùng bài → vẫn được cộng', async () => {
    const before = await playCountOf(trackIds.t02);

    const res = await postPlay(trackIds.t02, { token: tokens.member2 });

    expect(res.body.data).toEqual({ counted: true, playCount: before + 1 });
  });

  it('TC-UC-N2-03-09 sau 30 phút cùng người dùng nghe lại → được cộng', async () => {
    await prisma.playEvent.updateMany({
      where: { trackId: trackIds.t02, userId: userIds.follower },
      data: { createdAt: new Date(Date.now() - THIRTY_ONE_MINUTES_MS) },
    });
    const before = await playCountOf(trackIds.t02);

    const res = await postPlay(trackIds.t02, { token: tokens.follower });

    expect(res.body.data).toEqual({ counted: true, playCount: before + 1 });
  });

  it('TC-UC-N2-03-10 khách: cùng IP trong 30 phút chỉ tính 1 lượt, IP khác tính riêng', async () => {
    const before = await playCountOf(trackIds.t04);

    const first = await postPlay(trackIds.t04, { ip: '203.0.113.10' });
    const again = await postPlay(trackIds.t04, { ip: '203.0.113.10' });
    const otherIp = await postPlay(trackIds.t04, { ip: '203.0.113.11' });

    expect(first.body.data.counted).toBe(true);
    expect(again.body.data.counted).toBe(false);
    expect(otherIp.body.data.counted).toBe(true);
    expect(await playCountOf(trackIds.t04)).toBe(before + 2);
    const events = await prisma.playEvent.findMany({ where: { trackId: trackIds.t04 } });
    expect(
      events.every((event) => event.userId === null && /^[0-9a-f]{64}$/.test(event.ipHash)),
    ).toBe(true);
  });

  it('TC-UC-N2-03-11 không có quyền xem bài (khách nghe bài internal) → NOT_FOUND, không cộng', async () => {
    const before = await playCountOf(trackIds.t03);

    const res = await postPlay(trackIds.t03);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
    expect(await playCountOf(trackIds.t03)).toBe(before);
  });

  it('TC-UC-N2-03-12 chủ bài nghe bài pending của mình → được ghi nhận', async () => {
    const res = await postPlay(trackIds.t05, { token: tokens.member1 });

    expect(res.status).toBe(200);
    expect(res.body.data.counted).toBe(true);
  });

  it('TC-UC-N2-03-13 bài không tồn tại → NOT_FOUND; id sai → VALIDATION_ERROR', async () => {
    expect((await postPlay(999999)).body.error.code).toBe('NOT_FOUND');
    expect((await postPlay('x1')).body.error.code).toBe('VALIDATION_ERROR');
  });
});
