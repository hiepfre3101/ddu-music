const request = require('supertest');
const { createApp } = require('../../src/app');

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe('Khung ứng dụng Express', () => {
  const app = createApp();

  it('GET /api/v1/health trả về định dạng thành công thống nhất', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body).not.toHaveProperty('meta');
  });

  it('mọi response đều có header X-Request-Id dạng UUID', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.headers['x-request-id']).toMatch(UUID_PATTERN);
  });

  it('mỗi request có một request id khác nhau', async () => {
    const first = await request(app).get('/api/v1/health');
    const second = await request(app).get('/api/v1/health');

    expect(first.headers['x-request-id']).not.toBe(second.headers['x-request-id']);
  });

  it('route không tồn tại → 404 NOT_FOUND đúng định dạng lỗi', async () => {
    const res = await request(app).get('/api/v1/khong-ton-tai');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      error: { code: 'NOT_FOUND', message: expect.any(String) },
    });
    expect(res.headers['x-request-id']).toMatch(UUID_PATTERN);
  });

  it('body JSON sai cú pháp → 400 VALIDATION_ERROR', async () => {
    const res = await request(app)
      .post('/api/v1/health')
      .set('Content-Type', 'application/json')
      .send('{"title": ');

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('không lộ header X-Powered-By', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.headers).not.toHaveProperty('x-powered-by');
  });
});
