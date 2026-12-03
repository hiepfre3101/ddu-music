const request = require('supertest');
const { createApp } = require('../../src/app');
const prisma = require('../../src/repositories/prismaClient');
const { seedDatabase } = require('../../prisma/seed');
const data = require('../../prisma/seedData');
const { bearer, tokenForEmail } = require('../helpers/auth');

const app = createApp();
let trackIds;
let tokens;

const PENDING_COUNT = data.TRACKS.filter((t) => t.status === 'pending').length;

function listQueue(token, query = '') {
  return request(app).get(`/api/v1/moderation/tracks${query}`).set('Authorization', bearer(token));
}

function review(token, id, status) {
  return request(app)
    .patch(`/api/v1/moderation/tracks/${id}`)
    .set('Authorization', bearer(token))
    .send({ status });
}

beforeAll(async () => {
  ({ trackIds } = await seedDatabase(prisma));
  tokens = {
    media: await tokenForEmail('media@ddu.test'),
    admin: await tokenForEmail('admin@ddu.test'),
    event: await tokenForEmail('event@ddu.test'),
    leader: await tokenForEmail('leader@ddu.test'),
    member: await tokenForEmail('member1@ddu.test'),
  };
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('FR-N2-10 Duyệt bài công khai — /api/v1/moderation/tracks', () => {
  it('TC-UC-N2-10-01 media xem danh sách mặc định → chỉ bài pending, có meta phân trang', async () => {
    const res = await listQueue(tokens.media);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(PENDING_COUNT);
    expect(res.body.data.every((t) => t.status === 'pending')).toBe(true);
    expect(res.body.meta).toEqual({ page: 1, pageSize: 20, total: PENDING_COUNT, totalPages: 1 });
  });

  it('TC-UC-N2-10-02 lọc theo status=rejected', async () => {
    const res = await listQueue(tokens.admin, '?status=rejected');

    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data.every((t) => t.status === 'rejected')).toBe(true);
  });

  it('TC-UC-N2-10-03 admin duyệt bài pending → approved', async () => {
    const res = await review(tokens.admin, trackIds.t05, 'approved');

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('approved');
  });

  it('TC-UC-N2-10-04 media từ chối bài pending → rejected', async () => {
    const res = await review(tokens.media, trackIds.t12, 'rejected');

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('rejected');
  });

  it('TC-UC-N2-10-05 duyệt lại bài không còn pending → 409 TRACK_NOT_PENDING', async () => {
    const res = await review(tokens.media, trackIds.t05, 'rejected');

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('TRACK_NOT_PENDING');
  });

  it('TC-UC-N2-10-06 trạng thái duyệt không hợp lệ (hidden, pending) → 400 VALIDATION_ERROR', async () => {
    const hidden = await review(tokens.media, trackIds.t18, 'hidden');
    const pending = await review(tokens.media, trackIds.t18, 'pending');

    expect(hidden.body.error.code).toBe('VALIDATION_ERROR');
    expect(pending.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('TC-UC-N2-10-07 event, leader, member không được vào trang duyệt → 403 FORBIDDEN', async () => {
    for (const token of [tokens.event, tokens.leader, tokens.member]) {
      const list = await listQueue(token);
      const patch = await review(token, trackIds.t18, 'approved');
      expect(list.status).toBe(403);
      expect(patch.status).toBe(403);
    }
  });

  it('TC-UC-N2-10-08 khách → 401 UNAUTHORIZED', async () => {
    const res = await request(app).get('/api/v1/moderation/tracks');

    expect(res.status).toBe(401);
  });

  it('TC-UC-N2-10-09 duyệt bản thu không tồn tại → 404 NOT_FOUND', async () => {
    const res = await review(tokens.admin, 999999, 'approved');

    expect(res.status).toBe(404);
  });

  it('TC-UC-N2-10-10 bài vừa đăng public xuất hiện trong hàng chờ duyệt', async () => {
    await prisma.track.update({ where: { id: trackIds.t02 }, data: { status: 'pending' } });

    const res = await listQueue(tokens.media);

    expect(res.body.data.map((t) => t.id)).toContain(trackIds.t02);
  });
});
