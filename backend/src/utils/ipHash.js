const crypto = require('node:crypto');
const config = require('../config');

/**
 * Băm IP của khách (SHA-256, có trộn secret) để chống đếm trùng lượt nghe
 * mà không lưu IP thô vào CSDL. Kết quả là chuỗi hex 64 ký tự.
 */
function hashIp(ip) {
  return crypto
    .createHash('sha256')
    .update(`${config.jwtSecret}:${ip || 'unknown'}`)
    .digest('hex');
}

module.exports = { hashIp };
