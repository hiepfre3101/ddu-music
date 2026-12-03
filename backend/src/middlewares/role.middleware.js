const AppError = require('../utils/AppError');
const { hasMinRole } = require('../utils/roles');

/** Cho qua nếu vai trò của người dùng từ `minRole` trở lên. Đặt sau requireAuth. */
function requireMinRole(minRole) {
  return (req, res, next) => {
    if (!req.user) return next(new AppError('UNAUTHORIZED'));
    if (!hasMinRole(req.user.role, minRole)) return next(new AppError('FORBIDDEN'));
    return next();
  };
}

/** Cho qua nếu vai trò nằm trong danh sách (vd. duyệt bài: media, admin). Đặt sau requireAuth. */
function requireAnyRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new AppError('UNAUTHORIZED'));
    if (!roles.includes(req.user.role)) return next(new AppError('FORBIDDEN'));
    return next();
  };
}

module.exports = { requireMinRole, requireAnyRole };
