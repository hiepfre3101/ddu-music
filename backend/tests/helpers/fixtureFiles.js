const fs = require('node:fs');
const path = require('node:path');

const FIXTURES_DIR = path.resolve(__dirname, '..', 'fixtures');

/** Thời lượng (giây) của các file valid.* — script generateFixtures sinh đúng độ dài này. */
const FIXTURE_DURATION_SEC = 12;

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024;
const TOO_LARGE_FILE_NAME = 'too-large.mp3';
// 15,1 MB: vượt giới hạn 15 MB của FR-N2-01
const TOO_LARGE_SIZE_BYTES = Math.ceil(15.1 * 1024 * 1024);

function fixturePath(fileName) {
  return path.join(FIXTURES_DIR, fileName);
}

/**
 * Tạo file too-large.mp3 (> 15 MB) lúc chạy test: phần đầu là MP3 hợp lệ,
 * phần sau đệm 0 cho đủ dung lượng. Gọi removeTooLargeFile() sau khi test xong.
 */
function createTooLargeFile(sizeBytes = TOO_LARGE_SIZE_BYTES) {
  const head = fs.readFileSync(fixturePath('valid.mp3'));
  const buffer = Buffer.alloc(sizeBytes);
  head.copy(buffer, 0, 0, Math.min(head.length, sizeBytes));
  const filePath = fixturePath(TOO_LARGE_FILE_NAME);
  fs.writeFileSync(filePath, buffer);
  return filePath;
}

function removeTooLargeFile() {
  fs.rmSync(fixturePath(TOO_LARGE_FILE_NAME), { force: true });
}

module.exports = {
  FIXTURES_DIR,
  FIXTURE_DURATION_SEC,
  MAX_FILE_SIZE_BYTES,
  TOO_LARGE_SIZE_BYTES,
  fixturePath,
  createTooLargeFile,
  removeTooLargeFile,
};
