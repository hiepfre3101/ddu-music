const fs = require('node:fs');
const path = require('node:path');
const { parseEnv } = require('node:util');

const BACKEND_ROOT = path.resolve(__dirname, '..', '..');
const ENV_FILE_NAME = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';
const ENV_FILE_PATH = path.join(BACKEND_ROOT, ENV_FILE_NAME);

/**
 * Đọc file .env bằng util.parseEnv (Node >= 20.12, không cần dotenv) rồi gán vào process.env.
 * Biến đã có sẵn trong môi trường không bị ghi đè.
 * Không dùng process.loadEnvFile vì Jest cấp cho mỗi file test một bản sao process.env riêng.
 */
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const parsed = parseEnv(fs.readFileSync(filePath, 'utf8'));
  for (const [name, value] of Object.entries(parsed)) {
    if (process.env[name] === undefined) process.env[name] = value;
  }
}

loadEnvFile(ENV_FILE_PATH);

const nodeEnv = process.env.NODE_ENV || 'development';
const DEFAULT_LOG_LEVEL = nodeEnv === 'test' ? 'silent' : 'info';
const REQUIRED_ENV_VARS = ['DATABASE_URL', 'JWT_SECRET'];

/** Gọi khi khởi động server: thiếu biến bắt buộc thì dừng ngay, không chạy nửa vời. */
function assertRequiredConfig() {
  const missing = REQUIRED_ENV_VARS.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(`Thiếu biến môi trường: ${missing.join(', ')} (xem backend/.env.example)`);
  }
}

const config = Object.freeze({
  assertRequiredConfig,
  nodeEnv,
  port: Number(process.env.PORT) || 3000,
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  storageDriver: process.env.STORAGE_DRIVER || 'local',
  localStorageDir: path.resolve(BACKEND_ROOT, process.env.LOCAL_STORAGE_DIR || 'uploads'),
  cloudinary: Object.freeze({
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  }),
  logLevel: process.env.LOG_LEVEL || DEFAULT_LOG_LEVEL,
});

module.exports = config;
