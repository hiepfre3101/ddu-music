jest.mock('../../src/utils/logger');

const logger = require('../../src/utils/logger');
const AppError = require('../../src/utils/AppError');
const { errorHandler, notFoundHandler } = require('../../src/middlewares/error.middleware');

function createMockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('error.middleware', () => {
  beforeEach(() => jest.clearAllMocks());

  it('AppError → trả đúng status, code và message', () => {
    const res = createMockRes();

    errorHandler(new AppError('FORBIDDEN'), { id: 'req-1' }, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: { code: 'FORBIDDEN', message: 'Bạn không có quyền thực hiện thao tác này' },
    });
  });

  it('lỗi không xác định → 500 INTERNAL_ERROR, không lộ chi tiết lỗi, có ghi log', () => {
    const res = createMockRes();

    errorHandler(new Error('db password leaked'), { id: 'req-2' }, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    const body = res.json.mock.calls[0][0];
    expect(body.error.code).toBe('INTERNAL_ERROR');
    expect(body.error.message).not.toContain('db password');
    expect(logger.error).toHaveBeenCalledWith(
      'unhandled error',
      expect.objectContaining({ requestId: 'req-2' }),
    );
  });

  it('body quá lớn → VALIDATION_ERROR', () => {
    const res = createMockRes();
    const err = Object.assign(new Error('too large'), { type: 'entity.too.large' });

    errorHandler(err, { id: 'req-3' }, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json.mock.calls[0][0].error.code).toBe('VALIDATION_ERROR');
  });

  it('notFoundHandler chuyển AppError NOT_FOUND cho next()', () => {
    const next = jest.fn();

    notFoundHandler({ method: 'GET', path: '/abc' }, {}, next);

    const err = next.mock.calls[0][0];
    expect(err).toBeInstanceOf(AppError);
    expect(err.code).toBe('NOT_FOUND');
    expect(err.status).toBe(404);
  });
});
