const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const config = require('../config');

/** Tiền tố URL mà app.js dùng để phục vụ file lưu cục bộ. */
const LOCAL_PUBLIC_PREFIX = '/uploads';
const TRACKS_SUBDIR = 'tracks';

/** Đường dẫn tuyệt đối của file; chặn publicId kiểu "../../etc" thoát khỏi thư mục lưu trữ. */
function resolveSafePath(publicId) {
  const root = path.resolve(config.localStorageDir);
  const filePath = path.resolve(root, publicId);
  if (!filePath.startsWith(root + path.sep)) {
    throw new Error(`publicId không hợp lệ: ${publicId}`);
  }
  return filePath;
}

async function upload(buffer, { format }) {
  const publicId = `${TRACKS_SUBDIR}/${randomUUID()}.${format}`;
  const filePath = resolveSafePath(publicId);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, buffer);
  return { url: `${LOCAL_PUBLIC_PREFIX}/${publicId}`, publicId };
}

async function remove(publicId) {
  await fs.rm(resolveSafePath(publicId), { force: true });
}

module.exports = { upload, remove, LOCAL_PUBLIC_PREFIX };
