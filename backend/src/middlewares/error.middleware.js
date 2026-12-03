const AppError = require('../utils/AppError');
const logger = require('../utils/logger');
const { sendError } = require('../utils/response');

/** Route không tồn tại → NOT_FOUND. */
function notFoundHandler(req, res, next) {
  next(new AppError('NOT_FOUND', `Không tìm thấy đường dẫn ${req.method} ${req.path}`));
}

/** Chuyển các lỗi đã biết của Express/body-parser thành AppError; lỗi lạ trả về null. */
function toAppError(err) {
  if (err instanceof AppError) return err;
  if (err.type === 'entity.parse.failed') {
    return new AppError('VALIDATION_ERROR', 'Dữ liệu JSON không hợp lệ');
  }
  if (err.type === 'entity.too.large') {
    return new AppError('VALIDATION_ERROR', 'Dữ liệu gửi lên quá lớn');
  }
  return null;
}

/**
 * Error middleware cuối cùng: mọi lỗi đều trả về đúng định dạng thống nhất.
 * Phải giữ đủ 4 tham số để Express nhận diện đây là error handler.
 */
function errorHandler(err, req, res, _next) {
  const appError = toAppError(err);
  if (appError) return sendError(res, appError);

  logger.error('unhandled error', {
    requestId: req.id,
    message: err.message,
    stack: err.stack,
  });
  return sendError(res, new AppError('INTERNAL_ERROR'));
}

module.exports = { notFoundHandler, errorHandler };
