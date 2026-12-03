const AppError = require('../../src/utils/AppError');
const ERROR_CODES = require('../../src/utils/errorCodes');

describe('AppError', () => {
  it('lấy status và message mặc định từ errorCodes', () => {
    const err = new AppError('FILE_TOO_LARGE');

    expect(err).toBeInstanceOf(Error);
    expect(err.code).toBe('FILE_TOO_LARGE');
    expect(err.status).toBe(413);
    expect(err.message).toBe(ERROR_CODES.FILE_TOO_LARGE.message);
  });

  it('cho phép ghi đè message', () => {
    const err = new AppError('VALIDATION_ERROR', 'Tiêu đề không được để trống');

    expect(err.status).toBe(400);
    expect(err.message).toBe('Tiêu đề không được để trống');
  });

  it('mã lỗi chưa khai báo → INTERNAL_ERROR', () => {
    const err = new AppError('SOMETHING_UNDECLARED');

    expect(err.code).toBe('INTERNAL_ERROR');
    expect(err.status).toBe(500);
  });

  it('mọi mã lỗi đều có status HTTP hợp lệ và message tiếng Việt', () => {
    for (const [code, def] of Object.entries(ERROR_CODES)) {
      expect(code).toMatch(/^[A-Z_]+$/);
      expect(def.status).toBeGreaterThanOrEqual(400);
      expect(def.status).toBeLessThan(600);
      expect(def.message.length).toBeGreaterThan(0);
    }
  });
});
