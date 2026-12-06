const request = require('supertest');
const { createApp } = require('../../src/app');
const prisma = require('../../src/repositories/prismaClient');
const { seedDatabase } = require('../../prisma/seed');
const { bearer, tokenForEmail } = require('../helpers/auth');

const app = createApp();
let trackIds;
let userIds;
let tokens;

const TRACK_DURATION_SEC = 12; // fixture âm thanh dài 12 giây

function listComments(trackId, token) {
  const req = request(app).get(`/api/v1/tracks/${trackId}/comments`);
  return token ? req.set('Authorization', bearer(token)) : req;
}

function addComment(trackId, token, body) {
  const req = request(app).post(`/api/v1/tracks/${trackId}/comments`).send(body);
  return token ? req.set('Authorization', bearer(token)) : req;
}

function deleteComment(commentId, token) {
  const req = request(app).delete(`/api/v1/comments/${commentId}`);
  return token ? req.set('Authorization', bearer(token)) : req;
}

async function commentCountOf(id) {
  return (await prisma.track.findUniqueOrThrow({ where: { id } })).commentCount;
}

beforeAll(async () => {
  ({ trackIds, userIds } = await seedDatabase(prisma));
  tokens = {
    follower: await tokenForEmail('follower@ddu.test'),
    member1: await tokenForEmail('member1@ddu.test'),
    member2: await tokenForEmail('member2@ddu.test'),
    leader: await tokenForEmail('leader@ddu.test'),
    event: await tokenForEmail('event@ddu.test'),
    media: await tokenForEmail('media@ddu.test'),
    admin: await tokenForEmail('admin@ddu.test'),
  };
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('FR-N2-05 Bình luận theo mốc thời gian — GET /tracks/:id/comments', () => {
  it('TC-UC-N2-05-01 khách xem bình luận bài public: xếp theo mốc thời gian, có tác giả', async () => {
    const res = await listComments(trackIds.t01);

    expect(res.status).toBe(200);
    expect(res.body.data.map((comment) => comment.timestampSec)).toEqual([2, 5, 9]);
    expect(res.body.data[0]).toEqual({
      id: expect.any(Number),
      trackId: trackIds.t01,
      content: 'Đoạn mở đầu nghe rất cuốn!',
      timestampSec: 2,
      createdAt: expect.any(String),
      author: { id: userIds.follower, displayName: expect.any(String), avatarUrl: null },
    });
  });

  it('TC-UC-N2-05-02 bài internal: khách → NOT_FOUND, member → 200', async () => {
    expect((await listComments(trackIds.t03)).status).toBe(404);
    expect((await listComments(trackIds.t03, tokens.member2)).body.data).toHaveLength(1);
  });
});

describe('FR-N2-05 Thêm bình luận — POST /tracks/:id/comments', () => {
  it('TC-UC-N2-05-03 bình luận hợp lệ → 201, comment_count tăng 1', async () => {
    const before = await commentCountOf(trackIds.t02);

    const res = await addComment(trackIds.t02, tokens.follower, {
      content: '  Đoạn này hay quá  ',
      timestampSec: 4,
    });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      content: 'Đoạn này hay quá',
      timestampSec: 4,
      author: { id: userIds.follower },
    });
    expect(await commentCountOf(trackIds.t02)).toBe(before + 1);
  });

  it('TC-UC-N2-05-04 mốc biên 0 và đúng bằng thời lượng → hợp lệ', async () => {
    const atStart = await addComment(trackIds.t02, tokens.member1, {
      content: 'Mở đầu',
      timestampSec: 0,
    });
    const atEnd = await addComment(trackIds.t02, tokens.member1, {
      content: 'Kết bài',
      timestampSec: TRACK_DURATION_SEC,
    });

    expect(atStart.status).toBe(201);
    expect(atEnd.status).toBe(201);
  });

  it('TC-UC-N2-05-05 mốc thời gian âm → INVALID_TIMESTAMP', async () => {
    const res = await addComment(trackIds.t02, tokens.member1, {
      content: 'Mốc âm',
      timestampSec: -1,
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_TIMESTAMP');
  });

  it('TC-UC-N2-05-06 mốc lớn hơn thời lượng bài → INVALID_TIMESTAMP, không ghi CSDL', async () => {
    const before = await commentCountOf(trackIds.t02);

    const res = await addComment(trackIds.t02, tokens.member1, {
      content: 'Quá thời lượng',
      timestampSec: TRACK_DURATION_SEC + 1,
    });

    expect(res.body.error.code).toBe('INVALID_TIMESTAMP');
    expect(res.body.error.message).toMatch(/0 đến 12 giây/);
    expect(await commentCountOf(trackIds.t02)).toBe(before);
  });

  it('TC-UC-N2-05-07 nội dung 501 ký tự → VALIDATION_ERROR; 500 ký tự → hợp lệ', async () => {
    const tooLong = await addComment(trackIds.t02, tokens.member1, {
      content: 'a'.repeat(501),
      timestampSec: 1,
    });
    const maxLength = await addComment(trackIds.t02, tokens.member1, {
      content: 'a'.repeat(500),
      timestampSec: 1,
    });

    expect(tooLong.status).toBe(400);
    expect(tooLong.body.error.code).toBe('VALIDATION_ERROR');
    expect(maxLength.status).toBe(201);
  });

  it('TC-UC-N2-05-08 nội dung rỗng / chỉ khoảng trắng, mốc không phải số nguyên → VALIDATION_ERROR', async () => {
    const bodies = [
      { content: '   ', timestampSec: 1 },
      { timestampSec: 1 },
      { content: 'ok', timestampSec: 1.5 },
      { content: 'ok', timestampSec: '3' },
      { content: 'ok' },
    ];
    for (const body of bodies) {
      const res = await addComment(trackIds.t02, tokens.member1, body);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    }
  });

  it('TC-UC-N2-05-09 khách bình luận → UNAUTHORIZED', async () => {
    const res = await addComment(trackIds.t02, null, { content: 'Khách', timestampSec: 1 });

    expect(res.status).toBe(401);
  });

  it('TC-UC-N2-05-10 bình luận bài không có quyền xem → NOT_FOUND', async () => {
    const res = await addComment(trackIds.t05, tokens.member2, {
      content: 'Bài chờ duyệt',
      timestampSec: 1,
    });

    expect(res.status).toBe(404);
  });
});

describe('FR-N2-05 Xóa bình luận — DELETE /comments/:id', () => {
  async function createComment(token) {
    const res = await addComment(trackIds.t09, token, { content: 'Sẽ bị xóa', timestampSec: 3 });
    return res.body.data.id;
  }

  it('TC-UC-N2-05-11 người viết xóa bình luận của mình → 200, comment_count giảm 1', async () => {
    const id = await createComment(tokens.follower);
    const before = await commentCountOf(trackIds.t09);

    const res = await deleteComment(id, tokens.follower);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ id });
    expect(await commentCountOf(trackIds.t09)).toBe(before - 1);
    expect(await prisma.trackComment.findUnique({ where: { id } })).toBeNull();
  });

  it('TC-UC-N2-05-12 người khác (kể cả chủ bài, leader, event) xóa → FORBIDDEN', async () => {
    const id = await createComment(tokens.follower);

    for (const token of [tokens.member2, tokens.leader, tokens.event, tokens.member1]) {
      const res = await deleteComment(id, token);
      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('FORBIDDEN');
    }
    expect(await prisma.trackComment.findUnique({ where: { id } })).not.toBeNull();
  });

  it('TC-UC-N2-05-13 media và admin xóa bình luận của người khác → 200', async () => {
    const first = await createComment(tokens.follower);
    const second = await createComment(tokens.member1);

    expect((await deleteComment(first, tokens.media)).status).toBe(200);
    expect((await deleteComment(second, tokens.admin)).status).toBe(200);
  });

  it('TC-UC-N2-05-14 khách → UNAUTHORIZED; không tồn tại → NOT_FOUND; id sai → VALIDATION_ERROR', async () => {
    expect((await deleteComment(1)).status).toBe(401);
    expect((await deleteComment(999999, tokens.admin)).body.error.code).toBe('NOT_FOUND');
    expect((await deleteComment('x', tokens.admin)).body.error.code).toBe('VALIDATION_ERROR');
  });
});
