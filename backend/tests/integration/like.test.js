const request = require('supertest');
const { createApp } = require('../../src/app');
const prisma = require('../../src/repositories/prismaClient');
const { seedDatabase } = require('../../prisma/seed');
const { bearer, tokenForEmail } = require('../helpers/auth');

const app = createApp();
let trackIds;
let tokens;

function sendLike(method, id, token) {
  const req = request(app)[method](`/api/v1/tracks/${id}/likes`);
  return token ? req.set('Authorization', bearer(token)) : req;
}
const like = (id, token) => sendLike('post', id, token);
const unlike = (id, token) => sendLike('delete', id, token);

async function likeCountOf(id) {
  return (await prisma.track.findUniqueOrThrow({ where: { id } })).likeCount;
}

beforeAll(async () => {
  ({ trackIds } = await seedDatabase(prisma));
  tokens = {
    follower: await tokenForEmail('follower@ddu.test'),
    member1: await tokenForEmail('member1@ddu.test'),
    member2: await tokenForEmail('member2@ddu.test'),
  };
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('FR-N2-04 Thích / bỏ thích — /api/v1/tracks/:id/likes', () => {
  it('TC-UC-N2-04-01 thích bài → 201, like_count tăng 1', async () => {
    const before = await likeCountOf(trackIds.t02);

    const res = await like(trackIds.t02, tokens.follower);

    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({ liked: true, likeCount: before + 1 });
    expect(await likeCountOf(trackIds.t02)).toBe(before + 1);
  });

  it('TC-UC-N2-04-02 thích lần hai → ALREADY_LIKED (409), like_count không đổi', async () => {
    const before = await likeCountOf(trackIds.t02);

    const res = await like(trackIds.t02, tokens.follower);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('ALREADY_LIKED');
    expect(await likeCountOf(trackIds.t02)).toBe(before);
  });

  it('TC-UC-N2-04-03 chi tiết bài hiện likedByMe đúng theo người xem', async () => {
    const mine = await request(app)
      .get(`/api/v1/tracks/${trackIds.t02}`)
      .set('Authorization', bearer(tokens.follower));
    const other = await request(app)
      .get(`/api/v1/tracks/${trackIds.t02}`)
      .set('Authorization', bearer(tokens.member2));
    const guest = await request(app).get(`/api/v1/tracks/${trackIds.t02}`);

    expect(mine.body.data.likedByMe).toBe(true);
    expect(other.body.data.likedByMe).toBe(false);
    expect(guest.body.data.likedByMe).toBe(false);
  });

  it('TC-UC-N2-04-04 bỏ thích → 200, like_count giảm 1', async () => {
    const before = await likeCountOf(trackIds.t02);

    const res = await unlike(trackIds.t02, tokens.follower);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ liked: false, likeCount: before - 1 });
  });

  it('TC-UC-N2-04-05 bỏ thích bài chưa thích → NOT_FOUND, like_count không đổi', async () => {
    const before = await likeCountOf(trackIds.t02);

    const res = await unlike(trackIds.t02, tokens.follower);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
    expect(await likeCountOf(trackIds.t02)).toBe(before);
  });

  it('TC-UC-N2-04-06 khách thích / bỏ thích → UNAUTHORIZED', async () => {
    expect((await like(trackIds.t02)).body.error.code).toBe('UNAUTHORIZED');
    expect((await unlike(trackIds.t02)).status).toBe(401);
  });

  it('TC-UC-N2-04-07 thích bài không có quyền xem (follower + bài internal) → NOT_FOUND', async () => {
    const res = await like(trackIds.t03, tokens.follower);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('TC-UC-N2-04-08 thích bài không tồn tại → NOT_FOUND; id sai → VALIDATION_ERROR', async () => {
    expect((await like(999999, tokens.member1)).status).toBe(404);
    expect((await like('abc', tokens.member1)).body.error.code).toBe('VALIDATION_ERROR');
  });

  it('TC-UC-N2-04-09 nhiều người thích → đếm đúng tổng', async () => {
    const before = await likeCountOf(trackIds.t10);

    await like(trackIds.t10, tokens.member1);
    await like(trackIds.t10, tokens.member2);
    const res = await like(trackIds.t10, tokens.follower);

    expect(res.body.data.likeCount).toBe(before + 3);
    const rows = await prisma.trackLike.count({ where: { trackId: trackIds.t10 } });
    expect(rows).toBe(await likeCountOf(trackIds.t10));
  });
});
