const request = require('supertest');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { createApp } = require('../../src/app');
const config = require('../../src/config');
const prisma = require('../../src/repositories/prismaClient');
const { seedDatabase } = require('../../prisma/seed');
const { SEED_PASSWORD } = require('../../prisma/seedData');
const { bearer } = require('../helpers/auth');

const SEVEN_DAYS_SEC = 7 * 24 * 60 * 60;
const app = createApp();

function register(body) {
  return request(app).post('/api/v1/auth/register').send(body);
}

function login(body) {
  return request(app).post('/api/v1/auth/login').send(body);
}

const NEW_USER = { email: 'tan.sinh.vien@ddu.test', password: 'MatKhau123', displayName: 'Tân SV' };

beforeAll(async () => {
  await seedDatabase(prisma);
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('FR-N1-01 Đăng ký tài khoản — POST /api/v1/auth/register', () => {
  it('TC-UC-N1-01-01 đăng ký hợp lệ → 201, vai trò follower, trả token, không lộ mật khẩu', async () => {
    const res = await register(NEW_USER);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user).toMatchObject({
      email: NEW_USER.email,
      displayName: 'Tân SV',
      role: 'follower',
    });
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(JSON.stringify(res.body)).not.toMatch(/password/i);
  });

  it('TC-UC-N1-01-02 mật khẩu lưu dạng băm bcrypt cost 10 (NFR-03)', async () => {
    const user = await prisma.user.findUnique({ where: { email: NEW_USER.email } });

    expect(user.passwordHash).not.toBe(NEW_USER.password);
    expect(bcrypt.getRounds(user.passwordHash)).toBe(10);
    await expect(bcrypt.compare(NEW_USER.password, user.passwordHash)).resolves.toBe(true);
  });

  it('TC-UC-N1-01-03 email đã tồn tại (khác hoa thường, có khoảng trắng) → 409 EMAIL_EXISTS', async () => {
    const res = await register({ ...NEW_USER, email: '  Member1@DDU.test ' });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({
      success: false,
      error: { code: 'EMAIL_EXISTS', message: 'Email đã được sử dụng' },
    });
  });

  it('TC-UC-N1-01-04 mật khẩu 7 ký tự → 400 VALIDATION_ERROR', async () => {
    const res = await register({ ...NEW_USER, email: 'a1@ddu.test', password: '1234567' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.message).toMatch(/ít nhất 8 ký tự/);
  });

  it('TC-UC-N1-01-05 mật khẩu đúng 8 ký tự (biên) → 201', async () => {
    const res = await register({ ...NEW_USER, email: 'a2@ddu.test', password: '12345678' });

    expect(res.status).toBe(201);
  });

  it('TC-UC-N1-01-06 email sai định dạng → 400 VALIDATION_ERROR', async () => {
    const res = await register({ ...NEW_USER, email: 'khong-phai-email' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('TC-UC-N1-01-07 thiếu tên hiển thị → 400 VALIDATION_ERROR', async () => {
    const res = await register({ email: 'a3@ddu.test', password: '12345678' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('TC-UC-N1-01-08 tự gửi role=admin → bị bỏ qua, vẫn là follower', async () => {
    const res = await register({ ...NEW_USER, email: 'a4@ddu.test', role: 'admin' });

    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('follower');
  });
});

describe('FR-N1-02 Đăng nhập — POST /api/v1/auth/login, GET /api/v1/auth/me', () => {
  it('TC-UC-N1-02-01 đăng nhập đúng → 200, JWT hạn 7 ngày ký bằng JWT_SECRET', async () => {
    const res = await login({ email: 'member1@ddu.test', password: SEED_PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body.data.user).toMatchObject({ email: 'member1@ddu.test', role: 'member' });
    expect(res.body.data.user).not.toHaveProperty('passwordHash');
    const payload = jwt.verify(res.body.data.token, config.jwtSecret);
    expect(payload.exp - payload.iat).toBe(SEVEN_DAYS_SEC);
  });

  it('TC-UC-N1-02-02 sai mật khẩu → 401 INVALID_CREDENTIALS', async () => {
    const res = await login({ email: 'member1@ddu.test', password: 'SaiMatKhau1' });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('TC-UC-N1-02-03 email không tồn tại → cùng lỗi INVALID_CREDENTIALS (không lộ email nào có)', async () => {
    const wrongPassword = await login({ email: 'member1@ddu.test', password: 'SaiMatKhau1' });
    const unknownEmail = await login({ email: 'khongco@ddu.test', password: 'SaiMatKhau1' });

    expect(unknownEmail.status).toBe(401);
    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });

  it('TC-UC-N1-02-04 thiếu mật khẩu → 400 VALIDATION_ERROR', async () => {
    const res = await login({ email: 'member1@ddu.test' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('TC-UC-N1-02-05 GET /auth/me với token hợp lệ → thông tin người dùng, không có mật khẩu', async () => {
    const { body } = await login({ email: 'leader@ddu.test', password: SEED_PASSWORD });

    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', bearer(body.data.token));

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ email: 'leader@ddu.test', role: 'leader' });
    expect(res.body.data).not.toHaveProperty('passwordHash');
  });

  it('TC-UC-N1-02-06 GET /auth/me không có token → 401 UNAUTHORIZED', async () => {
    const res = await request(app).get('/api/v1/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('TC-UC-N1-02-07 token ký bằng secret khác → 401 UNAUTHORIZED', async () => {
    const forged = jwt.sign({ sub: '1', role: 'admin' }, 'secret-gia-mao', { expiresIn: '7d' });

    const res = await request(app).get('/api/v1/auth/me').set('Authorization', bearer(forged));

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('TC-UC-N1-02-08 token hết hạn → 401 UNAUTHORIZED, thông báo hết hạn', async () => {
    const user = await prisma.user.findUnique({ where: { email: 'member1@ddu.test' } });
    const expired = jwt.sign({ sub: String(user.id), role: user.role }, config.jwtSecret, {
      expiresIn: -10,
    });

    const res = await request(app).get('/api/v1/auth/me').set('Authorization', bearer(expired));

    expect(res.status).toBe(401);
    expect(res.body.error.message).toMatch(/hết hạn/);
  });

  it('TC-UC-N1-02-09 vai trò lấy từ CSDL, không tin vào role trong token', async () => {
    const user = await prisma.user.findUnique({ where: { email: 'follower@ddu.test' } });
    const tampered = jwt.sign({ sub: String(user.id), role: 'admin' }, config.jwtSecret, {
      expiresIn: '7d',
    });

    const res = await request(app).get('/api/v1/auth/me').set('Authorization', bearer(tampered));

    expect(res.status).toBe(200);
    expect(res.body.data.role).toBe('follower');
  });

  it('TC-UC-N1-02-10 token của tài khoản đã bị xóa → 401 UNAUTHORIZED', async () => {
    const reg = await register({ ...NEW_USER, email: 'se.bi.xoa@ddu.test' });
    await prisma.user.delete({ where: { email: 'se.bi.xoa@ddu.test' } });

    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', bearer(reg.body.data.token));

    expect(res.status).toBe(401);
  });
});
