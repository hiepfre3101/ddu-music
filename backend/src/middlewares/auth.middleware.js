const AppError = require('../utils/AppError');
const authService = require('../services/auth.service');

const BEARER_PREFIX = 'Bearer ';

function extractBearerToken(req) {
  const header = req.get('Authorization');
  if (!header || !header.startsWith(BEARER_PREFIX)) return null;
  return header.slice(BEARER_PREFIX.length).trim() || null;
}

/** Bắt buộc đăng nhập: gán req.user, thiếu/sai token → UNAUTHORIZED. */
async function requireAuth(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) return next(new AppError('UNAUTHORIZED'));
  req.user = await authService.authenticateToken(token);
  return next();
}

/**
 * Không bắt buộc đăng nhập (khách vẫn vào được): có token hợp lệ thì gán req.user.
 * Token sai vẫn báo UNAUTHORIZED để client biết cần đăng nhập lại.
 */
async function optionalAuth(req, res, next) {
  const token = extractBearerToken(req);
  req.user = token ? await authService.authenticateToken(token) : null;
  return next();
}

module.exports = { requireAuth, optionalAuth };
