const fs = require('node:fs');
const path = require('node:path');
const request = require('supertest');
const { createApp } = require('../../src/app');
const config = require('../../src/config');
const prisma = require('../../src/repositories/prismaClient');
const { seedDatabase } = require('../../prisma/seed');
const { bearer, tokenForEmail } = require('../helpers/auth');
const {
  FIXTURE_DURATION_SEC,
  createTooLargeFile,
  fixturePath,
  removeTooLargeFile,
} = require('../helpers/fixtureFiles');

const app = createApp();
const VALID_FIELDS = {
  title: 'Bản thu kiểm thử',
  description: 'Mô tả ngắn',
  genre: 'acoustic',
  instrumentGroup: 'guitar',
  visibility: 'public',
};

let tokens;

/** Gửi multipart POST /tracks. filePath = null để không đính kèm file. */
function uploadTrack(token, fields, filePath = fixturePath('valid.mp3')) {
  const req = request(app).post('/api/v1/tracks');
  if (token) req.set('Authorization', bearer(token));
  for (const [key, value] of Object.entries(fields)) req.field(key, value);
  if (filePath) req.attach('audio', filePath);
  return req;
}

beforeAll(async () => {
  await seedDatabase(prisma);
  tokens = {
    member: await tokenForEmail('member1@ddu.test'),
    follower: await tokenForEmail('follower@ddu.test'),
    event: await tokenForEmail('event@ddu.test'),
  };
});

afterAll(async () => {
  removeTooLargeFile();
  fs.rmSync(path.join(config.localStorageDir, 'tracks'), { recursive: true, force: true });
  await prisma.$disconnect();
});

describe('FR-N2-01 Tải bản thu lên — POST /api/v1/tracks', () => {
  it('TC-UC-N2-01-01 MP3 hợp lệ, bài public → 201, trạng thái pending, server tự đọc thời lượng', async () => {
    const res = await uploadTrack(tokens.member, VALID_FIELDS, fixturePath('valid.mp3'));

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      title: 'Bản thu kiểm thử',
      visibility: 'public',
      status: 'pending',
      format: 'mp3',
      durationSec: FIXTURE_DURATION_SEC,
      playCount: 0,
      likeCount: 0,
      commentCount: 0,
    });
    expect(res.body.data).not.toHaveProperty('audioPublicId');
  });

  it('TC-UC-N2-01-02 M4A hợp lệ, bài internal → 201, trạng thái approved ngay', async () => {
    const res = await uploadTrack(
      tokens.member,
      { ...VALID_FIELDS, visibility: 'internal' },
      fixturePath('valid.m4a'),
    );

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ format: 'm4a', status: 'approved' });
  });

  it('TC-UC-N2-01-03 WAV hợp lệ → 201, file lưu trên storage và tải lại được qua audioUrl', async () => {
    const res = await uploadTrack(tokens.member, VALID_FIELDS, fixturePath('valid.wav'));

    expect(res.status).toBe(201);
    expect(res.body.data.format).toBe('wav');
    const audio = await request(app).get(res.body.data.audioUrl);
    expect(audio.status).toBe(200);
    expect(Number(audio.headers['content-length'])).toBe(res.body.data.sizeBytes);
  });

  it('TC-UC-N2-01-04 file 15,1 MB → 413 FILE_TOO_LARGE', async () => {
    const res = await uploadTrack(tokens.member, VALID_FIELDS, createTooLargeFile());

    expect(res.status).toBe(413);
    expect(res.body.error.code).toBe('FILE_TOO_LARGE');
  });

  it('TC-UC-N2-01-05 fake.mp3 (thực chất là văn bản) → 415 UNSUPPORTED_FORMAT', async () => {
    const res = await uploadTrack(tokens.member, VALID_FIELDS, fixturePath('fake.mp3'));

    expect(res.status).toBe(415);
    expect(res.body.error.code).toBe('UNSUPPORTED_FORMAT');
  });

  it('TC-UC-N2-01-06 thiếu tiêu đề → 400 VALIDATION_ERROR', async () => {
    const withoutTitle = { ...VALID_FIELDS };
    delete withoutTitle.title;

    const res = await uploadTrack(tokens.member, withoutTitle);

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual({ code: 'VALIDATION_ERROR', message: 'Vui lòng nhập tiêu đề' });
  });

  it('TC-UC-N2-01-07 tiêu đề 151 ký tự → VALIDATION_ERROR; đúng 150 ký tự → 201', async () => {
    const tooLong = await uploadTrack(tokens.member, { ...VALID_FIELDS, title: 'a'.repeat(151) });
    const boundary = await uploadTrack(tokens.member, { ...VALID_FIELDS, title: 'a'.repeat(150) });

    expect(tooLong.status).toBe(400);
    expect(tooLong.body.error.code).toBe('VALIDATION_ERROR');
    expect(boundary.status).toBe(201);
  });

  it('TC-UC-N2-01-08 mô tả 1001 ký tự → 400 VALIDATION_ERROR', async () => {
    const res = await uploadTrack(tokens.member, {
      ...VALID_FIELDS,
      description: 'x'.repeat(1001),
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it.each(['genre', 'instrumentGroup', 'visibility'])(
    'TC-UC-N2-01-09 thiếu hoặc sai %s → 400 VALIDATION_ERROR',
    async (field) => {
      const missing = { ...VALID_FIELDS };
      delete missing[field];

      const resMissing = await uploadTrack(tokens.member, missing);
      const resInvalid = await uploadTrack(tokens.member, { ...VALID_FIELDS, [field]: 'jazz-xyz' });

      expect(resMissing.body.error.code).toBe('VALIDATION_ERROR');
      expect(resInvalid.body.error.code).toBe('VALIDATION_ERROR');
    },
  );

  it('TC-UC-N2-01-10 không đính kèm file → 400 FILE_REQUIRED', async () => {
    const res = await uploadTrack(tokens.member, VALID_FIELDS, null);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('FILE_REQUIRED');
  });

  it('TC-UC-N2-01-11 follower tải bài → 403 FORBIDDEN', async () => {
    const res = await uploadTrack(tokens.follower, VALID_FIELDS);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('TC-UC-N2-01-12 khách (chưa đăng nhập) tải bài → 401 UNAUTHORIZED', async () => {
    const res = await uploadTrack(null, VALID_FIELDS);

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('TC-UC-N2-01-13 vai trò event (cao hơn member) được tải bài', async () => {
    const res = await uploadTrack(tokens.event, VALID_FIELDS);

    expect(res.status).toBe(201);
  });

  it('TC-UC-N2-01-14 bản ghi trong CSDL khớp với file đã lưu', async () => {
    const res = await uploadTrack(tokens.member, VALID_FIELDS, fixturePath('valid.mp3'));
    const track = await prisma.track.findUnique({ where: { id: res.body.data.id } });
    const storedFile = path.join(config.localStorageDir, track.audioPublicId);

    expect(fs.statSync(storedFile).size).toBe(track.sizeBytes);
    expect(track.sizeBytes).toBe(fs.statSync(fixturePath('valid.mp3')).size);
  });
});
