jest.mock('../../src/utils/logger');

const { EventEmitter } = require('node:events');
const logger = require('../../src/utils/logger');
const { requestLogger } = require('../../src/middlewares/requestLogger.middleware');

function createMockRes() {
  const res = new EventEmitter();
  res.headers = {};
  res.statusCode = 201;
  res.setHeader = (name, value) => {
    res.headers[name] = value;
  };
  return res;
}

describe('requestLogger.middleware', () => {
  it('gán request id, đặt header X-Request-Id và gọi next()', () => {
    const req = { method: 'POST', originalUrl: '/api/v1/tracks' };
    const res = createMockRes();
    const next = jest.fn();

    requestLogger(req, res, next);

    expect(req.id).toEqual(expect.any(String));
    expect(res.headers['X-Request-Id']).toBe(req.id);
    expect(next).toHaveBeenCalledTimes(1);
  });

  it('khi response kết thúc thì ghi log đủ request id, method, path, status, thời gian', () => {
    const req = { method: 'GET', originalUrl: '/api/v1/tracks?page=2' };
    const res = createMockRes();

    requestLogger(req, res, jest.fn());
    res.emit('finish');

    expect(logger.info).toHaveBeenCalledWith('request', {
      requestId: req.id,
      method: 'GET',
      path: '/api/v1/tracks',
      status: 201,
      durationMs: expect.any(Number),
    });
  });
});
