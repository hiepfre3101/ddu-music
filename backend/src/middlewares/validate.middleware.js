const AppError = require('../utils/AppError');

/**
 * Kiểm tra req[source] bằng schema zod.
 * Hợp lệ: dữ liệu đã chuẩn hóa nằm ở req.validated[source] (các trường lạ bị loại bỏ).
 * Không hợp lệ: VALIDATION_ERROR kèm thông báo của lỗi đầu tiên.
 */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      return next(new AppError('VALIDATION_ERROR', result.error.issues[0].message));
    }
    req.validated = { ...req.validated, [source]: result.data };
    return next();
  };
}

module.exports = { validate };
