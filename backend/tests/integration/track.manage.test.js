const fs = require('node:fs');
const path = require('node:path');
const request = require('supertest');
const { createApp } = require('../../src/app');
const config = require('../../src/config');
const prisma = require('../../src/repositories/prismaClient');
const { seedDatabase } = require('../../prisma/seed');
const { bearer, tokenForEmail } = require('../helpers/auth');

const app = createApp();
let trackIds;
let tokens;

function patchTrack(token, id, body) {
  return request(app).patch(`/api/v1/tracks/${id}`).set('Authorization', bearer(token)).send(body);
}

function deleteTrack(token, id) {
  const req = request(app).delete(`/api/v1/tracks/${id}`);
  return token ? req.set('Authorization', bearer(token)) : req;
}

beforeAll(async () => {
  ({ trackIds } = await seedDatabase(prisma));
  tokens = {
    member1: await tokenForEmail('member1@ddu.test'),
    member2: await tokenForEmail('member2@ddu.test'),
    admin: await tokenForEmail('admin@ddu.test'),
  };
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('FR-N2-09 Sửa bản thu — PATCH /api/v1/tracks/:id', () => {
  it('TC-UC-N2-09-01 chủ bài sửa tiêu đề, mô tả, thể loại → 200, trạng thái giữ nguyên', async () => {
    const res = await patchTrack(tokens.member1, trackIds.t03, {
      title: 'Bản nháp số 8',
      description: 'Đã thu lại phần điệp khúc',
      genre: 'ballad',
    });

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      title: 'Bản nháp số 8',
      description: 'Đã thu lại phần điệp khúc',
      genre: 'ballad',
      visibility: 'internal',
      status: 'approved',
    });
  });

  it('TC-UC-N2-09-02 chuyển internal → public → trạng thái quay về pending', async () => {
    const res = await patchTrack(tokens.member1, trackIds.t06, { visibility: 'public' });

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ visibility: 'public', status: 'pending' });
  });

  it('TC-UC-N2-09-03 bài public đã duyệt chỉ sửa tiêu đề → vẫn approved', async () => {
    const res = await patchTrack(tokens.member1, trackIds.t01, { title: 'Chiều sân trường (2)' });

    expect(res.body.data).toMatchObject({ visibility: 'public', status: 'approved' });
  });

  it('TC-UC-N2-09-04 gửi lại visibility=public cho bài vốn public → không reset trạng thái', async () => {
    const res = await patchTrack(tokens.member1, trackIds.t02, { visibility: 'public' });

    expect(res.body.data.status).toBe('approved');
  });

  it('TC-UC-N2-09-05 người khác (kể cả admin) sửa bài → 403 FORBIDDEN', async () => {
    const byMember = await patchTrack(tokens.member2, trackIds.t01, { title: 'Bị sửa' });
    const byAdmin = await patchTrack(tokens.admin, trackIds.t01, { title: 'Bị sửa' });

    expect(byMember.status).toBe(403);
    expect(byAdmin.status).toBe(403);
    expect(byMember.body.error.code).toBe('FORBIDDEN');
  });

  it('TC-UC-N2-09-06 body rỗng hoặc tiêu đề rỗng → 400 VALIDATION_ERROR', async () => {
    const empty = await patchTrack(tokens.member1, trackIds.t01, {});
    const blankTitle = await patchTrack(tokens.member1, trackIds.t01, { title: '   ' });

    expect(empty.body.error.code).toBe('VALIDATION_ERROR');
    expect(blankTitle.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('TC-UC-N2-09-07 không cho sửa trạng thái qua PATCH /tracks (trường lạ bị bỏ qua)', async () => {
    const res = await patchTrack(tokens.member1, trackIds.t07, {
      title: 'Cover mới',
      status: 'approved',
    });

    expect(res.body.data.status).toBe('rejected');
  });

  it('TC-UC-N2-09-08 bản thu không tồn tại → 404 NOT_FOUND; id sai định dạng → 400', async () => {
    const notFound = await patchTrack(tokens.member1, 999999, { title: 'X' });
    const badId = await patchTrack(tokens.member1, 'abc', { title: 'X' });

    expect(notFound.status).toBe(404);
    expect(badId.status).toBe(400);
  });
});

describe('FR-N2-09 Xóa bản thu — DELETE /api/v1/tracks/:id', () => {
  it('TC-UC-N2-09-09 chủ bài xóa → 200, xóa cả lượt thích, bình luận, file trên storage', async () => {
    const track = await prisma.track.findUnique({ where: { id: trackIds.t04 } });
    const filePath = path.join(config.localStorageDir, track.audioPublicId);
    expect(fs.existsSync(filePath)).toBe(true);

    const res = await deleteTrack(tokens.member1, trackIds.t04);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ id: trackIds.t04 });
    expect(await prisma.track.findUnique({ where: { id: trackIds.t04 } })).toBeNull();
    expect(await prisma.trackLike.count({ where: { trackId: trackIds.t04 } })).toBe(0);
    expect(await prisma.trackComment.count({ where: { trackId: trackIds.t04 } })).toBe(0);
    expect(await prisma.playlistTrack.count({ where: { trackId: trackIds.t04 } })).toBe(0);
    expect(fs.existsSync(filePath)).toBe(false);
  });

  it('TC-UC-N2-09-10 admin xóa bài của người khác → 200', async () => {
    const res = await deleteTrack(tokens.admin, trackIds.t10);

    expect(res.status).toBe(200);
  });

  it('TC-UC-N2-09-11 thành viên khác xóa bài → 403 FORBIDDEN, bài vẫn còn', async () => {
    const res = await deleteTrack(tokens.member2, trackIds.t01);

    expect(res.status).toBe(403);
    expect(await prisma.track.count({ where: { id: trackIds.t01 } })).toBe(1);
  });

  it('TC-UC-N2-09-12 khách xóa bài → 401 UNAUTHORIZED', async () => {
    const res = await deleteTrack(null, trackIds.t01);

    expect(res.status).toBe(401);
  });

  it('TC-UC-N2-09-13 xóa bài đã bị xóa → 404 NOT_FOUND', async () => {
    const res = await deleteTrack(tokens.member1, trackIds.t04);

    expect(res.status).toBe(404);
  });
});
