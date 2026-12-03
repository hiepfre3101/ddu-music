const ERROR_CODES = require('./errorCodes');

/**
 * Lỗi nghiệp vụ có mã lỗi chuẩn. Service ném AppError, error middleware
 * chuyển thành response { success: false, error: { code, message } }.
 */
class AppError extends Error {
  constructor(code, message) {
    const knownCode = Object.hasOwn(ERROR_CODES, code) ? code : 'INTERNAL_ERROR';
    const definition = ERROR_CODES[knownCode];
    super(message || definition.message);
    this.name = 'AppError';
    this.code = knownCode;
    this.status = definition.status;
  }
}

module.exports = AppError;
