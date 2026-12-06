const request = require('supertest');
const { createApp } = require('../../src/app');
const prisma = require('../../src/repositories/prismaClient');
const { seedDatabase } = require('../../prisma/seed');
const { bearer, tokenForEmail } = require('../helpers/auth');

const app = createApp();
let trackIds;
let userIds;
let tokens;

// Bài public + approved trong seed (khách thấy được), và bài internal + approved
const PUBLIC_APPROVED = ['t01', 't02', 't04', 't09', 't10', 't15', 't17', 't19', 't20'];
const INTERNAL_APPROVED = ['t03', 't06', 't11', 't16'];

function listTracks(query = {}, token) {
  const req = request(app).get('/api/v1/tracks').query(query);
  return token ? req.set('Authorization', bearer(token)) : req;
}

function getTrack(id, token) {
  const req = request(app).get(`/api/v1/tracks/${id}`);
  return token ? req.set('Authorization', bearer(token)) : req;
}

const idsOf = (keys) => keys.map((key) => trackIds[key]).sort((a, b) => a - b);
const sortedIds = (res) => res.body.data.map((track) => track.id).sort((a, b) => a - b);

beforeAll(async () => {
  ({ trackIds, userIds } = await seedDatabase(prisma));
  tokens = {
    follower: await tokenForEmail('follower@ddu.test'),
    member1: await tokenForEmail('member1@ddu.test'),
    member2: await tokenForEmail('member2@ddu.test'),
    event: await tokenForEmail('event@ddu.test'),
    media: await tokenForEmail('media@ddu.test'),
  };
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('FR-N2-02 Khám phá bản thu — GET /api/v1/tracks', () => {
  it('TC-UC-N2-02-01 khách: chỉ thấy bài public đã duyệt, có meta phân trang', async () => {
    const res = await listTracks();

    expect(res.status).toBe(200);
    expect(sortedIds(res)).toEqual(idsOf(PUBLIC_APPROVED));
    expect(res.body.meta).toEqual({ page: 1, pageSize: 20, total: 9, totalPages: 1 });
  });

  it('TC-UC-N2-02-02 follower giống khách: không thấy bài nội bộ', async () => {
    const res = await listTracks({}, tokens.follower);

    expect(sortedIds(res)).toEqual(idsOf(PUBLIC_APPROVED));
  });

  it('TC-UC-N2-02-03 member: thấy thêm bài internal đã duyệt, không thấy bài chưa duyệt', async () => {
    const res = await listTracks({}, tokens.member1);

    expect(sortedIds(res)).toEqual(idsOf([...PUBLIC_APPROVED, ...INTERNAL_APPROVED]));
    expect(res.body.data.every((track) => track.status === 'approved')).toBe(true);
  });

  it('TC-UC-N2-02-04 media: danh sách vẫn chỉ gồm bài đã duyệt', async () => {
    const res = await listTracks({}, tokens.media);

    expect(res.body.meta.total).toBe(PUBLIC_APPROVED.length + INTERNAL_APPROVED.length);
    expect(res.body.data.every((track) => track.status === 'approved')).toBe(true);
  });

  it('TC-UC-N2-02-05 lọc theo thể loại và nhóm nhạc cụ', async () => {
    const byGenre = await listTracks({ genre: 'rock' });
    const byBoth = await listTracks({ genre: 'ballad', instrumentGroup: 'piano' });

    expect(sortedIds(byGenre)).toEqual(idsOf(['t15', 't17']));
    expect(sortedIds(byBoth)).toEqual(idsOf(['t09']));
  });

  it('TC-UC-N2-02-06 sắp xếp popular: nhiều lượt nghe trước', async () => {
    const res = await listTracks({ sort: 'popular' });
    const playCounts = res.body.data.map((track) => track.playCount);

    expect(res.body.data[0].id).toBe(trackIds.t19);
    expect(playCounts).toEqual([...playCounts].sort((a, b) => b - a));
  });

  it('TC-UC-N2-02-07 sắp xếp mặc định newest: mới nhất trước', async () => {
    const res = await listTracks();
    const times = res.body.data.map((track) => new Date(track.createdAt).getTime());

    expect(res.body.data[0].id).toBe(trackIds.t01);
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });

  it('TC-UC-N2-02-08 tham số sai (genre, sort, page) → VALIDATION_ERROR', async () => {
    for (const query of [{ genre: 'jazz' }, { sort: 'oldest' }, { page: 0 }, { page: 'abc' }]) {
      const res = await listTracks(query);
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    }
  });

  it('TC-UC-N2-02-09 tham số rỗng coi như không lọc', async () => {
    const res = await listTracks({ genre: '', instrumentGroup: '', sort: '' });

    expect(res.status).toBe(200);
    expect(res.body.meta.total).toBe(PUBLIC_APPROVED.length);
  });

  it('TC-UC-N2-02-10 token sai → UNAUTHORIZED (không âm thầm coi là khách)', async () => {
    const res = await listTracks({}, 'token-sai');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('TC-UC-N2-02-11 phân trang 20 bài/trang', async () => {
    const extra = Array.from({ length: 15 }, (_, index) => ({
      userId: userIds.member2,
      title: `Bài phân trang ${index + 1}`,
      genre: 'other',
      instrumentGroup: 'other',
      visibility: 'public',
      status: 'approved',
      audioUrl: '/uploads/seed/t01.mp3',
      audioPublicId: `test/paging-${index}.mp3`,
      format: 'mp3',
      sizeBytes: 1000,
      durationSec: 12,
    }));
    await prisma.track.createMany({ data: extra });

    const page1 = await listTracks({ page: 1 });
    const page2 = await listTracks({ page: 2 });
    const page3 = await listTracks({ page: 3 });

    expect(page1.body.data).toHaveLength(20);
    expect(page2.body.data).toHaveLength(4);
    expect(page2.body.meta).toEqual({ page: 2, pageSize: 20, total: 24, totalPages: 2 });
    expect(page3.body.data).toEqual([]);
    const allIds = [...page1.body.data, ...page2.body.data].map((track) => track.id);
    expect(new Set(allIds).size).toBe(24);
  });
});

describe('FR-N2-03 Chi tiết bản thu — GET /api/v1/tracks/:id', () => {
  it('TC-UC-N2-03-01 khách xem bài public đã duyệt → 200, không lộ audioPublicId', async () => {
    const res = await getTrack(trackIds.t01);

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      id: trackIds.t01,
      title: 'Chiều sân trường',
      durationSec: 12,
      owner: { id: userIds.member1, displayName: expect.any(String) },
    });
    expect(res.body.data).not.toHaveProperty('audioPublicId');
    expect(res.body.data.audioUrl).toMatch(/^\/uploads\/seed\//);
  });

  it('TC-UC-N2-03-02 bài internal: khách và follower → NOT_FOUND, member → 200', async () => {
    expect((await getTrack(trackIds.t03)).status).toBe(404);
    expect((await getTrack(trackIds.t03, tokens.follower)).body.error.code).toBe('NOT_FOUND');
    expect((await getTrack(trackIds.t03, tokens.member2)).status).toBe(200);
  });

  it('TC-UC-N2-03-03 bài pending: chủ bài và media xem được, member khác và event thì không', async () => {
    expect((await getTrack(trackIds.t05, tokens.member1)).status).toBe(200);
    expect((await getTrack(trackIds.t05, tokens.media)).status).toBe(200);
    expect((await getTrack(trackIds.t05, tokens.member2)).status).toBe(404);
    expect((await getTrack(trackIds.t05, tokens.event)).status).toBe(404);
  });

  it('TC-UC-N2-03-04 bài hidden, rejected: người ngoài không xem được', async () => {
    expect((await getTrack(trackIds.t14)).status).toBe(404);
    expect((await getTrack(trackIds.t07, tokens.member2)).status).toBe(404);
  });

  it('TC-UC-N2-03-05 id không tồn tại → NOT_FOUND; id sai định dạng → VALIDATION_ERROR', async () => {
    expect((await getTrack(999999)).body.error.code).toBe('NOT_FOUND');
    expect((await getTrack('abc')).body.error.code).toBe('VALIDATION_ERROR');
  });
});
