const request = require('supertest');
const { createApp } = require('../../src/app');
const prisma = require('../../src/repositories/prismaClient');
const { seedDatabase } = require('../../prisma/seed');
const { canViewTrack } = require('../../src/services/trackAccess.service');
const { bearer, tokenForEmail } = require('../helpers/auth');

const app = createApp();
let trackIds;
let userIds;
let tokens;

function api(method, path, token) {
  const req = request(app)[method](`/api/v1${path}`);
  return token ? req.set('Authorization', bearer(token)) : req;
}

const idsOf = (keys) => keys.map((key) => trackIds[key]).sort((a, b) => a - b);
const sortedIds = (tracks) => tracks.map((track) => track.id).sort((a, b) => a - b);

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

describe('FR-N2-07 Hồ sơ người dùng — GET /api/v1/users/:id', () => {
  it('TC-UC-N2-07-01 khách xem hồ sơ: số follower/following, không lộ email và mật khẩu', async () => {
    const res = await api('get', `/users/${userIds.member1}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      id: userIds.member1,
      displayName: expect.any(String),
      role: 'member',
      followerCount: 3,
      followingCount: 2,
      isFollowing: false,
    });
    expect(res.body.data).not.toHaveProperty('email');
    expect(res.body.data).not.toHaveProperty('passwordHash');
    expect(res.body.meta).toMatchObject({ page: 1, pageSize: 20 });
  });

  it('TC-UC-N2-07-02 bài trên hồ sơ theo quyền xem của từng người', async () => {
    const asGuest = await api('get', `/users/${userIds.member1}`);
    const asMember = await api('get', `/users/${userIds.member1}`, tokens.member2);
    const asOwner = await api('get', `/users/${userIds.member1}`, tokens.member1);
    const asMedia = await api('get', `/users/${userIds.member1}`, tokens.media);
    const all = ['t01', 't02', 't03', 't04', 't05', 't06', 't07', 't08'];

    expect(sortedIds(asGuest.body.data.tracks)).toEqual(idsOf(['t01', 't02', 't04']));
    expect(sortedIds(asMember.body.data.tracks)).toEqual(
      idsOf(['t01', 't02', 't03', 't04', 't06']),
    );
    expect(sortedIds(asOwner.body.data.tracks)).toEqual(idsOf(all));
    expect(sortedIds(asMedia.body.data.tracks)).toEqual(idsOf(all));
  });

  it('TC-UC-N2-07-03 isFollowing đúng theo người xem', async () => {
    const res = await api('get', `/users/${userIds.member1}`, tokens.follower);

    expect(res.body.data.isFollowing).toBe(true);
  });

  it('TC-UC-N2-07-04 không tồn tại → NOT_FOUND; id sai → VALIDATION_ERROR', async () => {
    expect((await api('get', '/users/999999')).body.error.code).toBe('NOT_FOUND');
    expect((await api('get', '/users/abc')).body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('FR-N2-07 Theo dõi — POST/DELETE /api/v1/users/:id/follow', () => {
  it('TC-UC-N2-07-05 theo dõi → following true, số follower tăng 1', async () => {
    const before = (await api('get', `/users/${userIds.member2}`)).body.data.followerCount;

    const res = await api('post', `/users/${userIds.member2}/follow`, tokens.event);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ following: true, followerCount: before + 1 });
  });

  it('TC-UC-N2-07-06 theo dõi lại lần nữa → không tạo trùng (idempotent)', async () => {
    const before = (await api('get', `/users/${userIds.member2}`)).body.data.followerCount;

    const res = await api('post', `/users/${userIds.member2}/follow`, tokens.event);

    expect(res.body.data).toEqual({ following: true, followerCount: before });
  });

  it('TC-UC-N2-07-07 bỏ theo dõi → following false, số follower giảm 1; bỏ lần nữa vẫn 200', async () => {
    const before = (await api('get', `/users/${userIds.member2}`)).body.data.followerCount;

    const res = await api('delete', `/users/${userIds.member2}/follow`, tokens.event);
    const again = await api('delete', `/users/${userIds.member2}/follow`, tokens.event);

    expect(res.body.data).toEqual({ following: false, followerCount: before - 1 });
    expect(again.status).toBe(200);
    expect(again.body.data.followerCount).toBe(before - 1);
  });

  it('TC-UC-N2-07-08 tự theo dõi mình → CANNOT_FOLLOW_SELF (400)', async () => {
    const res = await api('post', `/users/${userIds.member1}/follow`, tokens.member1);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('CANNOT_FOLLOW_SELF');
    expect(
      await prisma.follow.count({
        where: { followerId: userIds.member1, followingId: userIds.member1 },
      }),
    ).toBe(0);
  });

  it('TC-UC-N2-07-09 khách theo dõi → UNAUTHORIZED; người không tồn tại → NOT_FOUND', async () => {
    expect((await api('post', `/users/${userIds.member1}/follow`)).status).toBe(401);
    expect((await api('post', '/users/999999/follow', tokens.member1)).body.error.code).toBe(
      'NOT_FOUND',
    );
  });
});

describe('FR-N2-08 Bảng tin — GET /api/v1/feed', () => {
  it('TC-UC-N2-08-01 follower: bài public đã duyệt của người mình theo dõi, mới nhất trước', async () => {
    const res = await api('get', '/feed', tokens.follower);
    const times = res.body.data.map((track) => new Date(track.createdAt).getTime());

    expect(res.status).toBe(200);
    expect(sortedIds(res.body.data)).toEqual(
      idsOf(['t01', 't02', 't04', 't09', 't10', 't15', 't17']),
    );
    expect(times).toEqual([...times].sort((a, b) => b - a));
    expect(res.body.meta).toEqual({ page: 1, pageSize: 20, total: 7, totalPages: 1 });
  });

  it('TC-UC-N2-08-02 bảng tin không chứa bài người xem không có quyền xem', async () => {
    const res = await api('get', '/feed', tokens.follower);
    const viewer = { id: userIds.follower, role: 'follower' };
    const rows = await prisma.track.findMany({ where: { id: { in: sortedIds(res.body.data) } } });

    expect(rows.every((track) => canViewTrack(viewer, track))).toBe(true);
    for (const key of ['t03', 't05', 't06', 't07', 't08', 't11', 't12', 't13', 't14', 't16']) {
      expect(sortedIds(res.body.data)).not.toContain(trackIds[key]);
    }
  });

  it('TC-UC-N2-08-03 member: thấy thêm bài internal đã duyệt, không thấy bài chưa duyệt', async () => {
    const res = await api('get', '/feed', tokens.member1); // theo dõi member2, leader

    expect(sortedIds(res.body.data)).toEqual(idsOf(['t09', 't10', 't11', 't15', 't16', 't17']));
  });

  it('TC-UC-N2-08-04 không theo dõi ai → bảng tin rỗng', async () => {
    const res = await api('get', '/feed', tokens.event);

    expect(res.body.data).toEqual([]);
    expect(res.body.meta.total).toBe(0);
  });

  it('TC-UC-N2-08-05 khách → UNAUTHORIZED; page sai → VALIDATION_ERROR', async () => {
    expect((await api('get', '/feed')).status).toBe(401);
    expect((await api('get', '/feed?page=0', tokens.follower)).body.error.code).toBe(
      'VALIDATION_ERROR',
    );
  });
});
