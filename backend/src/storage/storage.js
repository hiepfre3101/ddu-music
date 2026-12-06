const config = require('../config');

/**
 * Interface lưu file mà service được phép dùng:
 *   upload(buffer, meta) → Promise<{ url, publicId }>   (meta: { format, userId })
 *   remove(publicId)     → Promise<void>
 * Bản cài đặt chọn theo STORAGE_DRIVER=cloudinary|local. Khi test luôn dùng local (hoặc mock).
 */
const DRIVERS = Object.freeze({
  local: () => require('./local.storage'),
  cloudinary: () => require('./cloudinary.storage'),
});

function resolveDriver(name = config.storageDriver) {
  const loadDriver = DRIVERS[name];
  if (!loadDriver) throw new Error(`STORAGE_DRIVER không hợp lệ: ${name} (local | cloudinary)`);
  return loadDriver();
}

function upload(buffer, meta) {
  return resolveDriver().upload(buffer, meta);
}

function remove(publicId) {
  return resolveDriver().remove(publicId);
}

module.exports = { upload, remove, resolveDriver };
