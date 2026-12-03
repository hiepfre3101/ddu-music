const fs = require('node:fs');
const path = require('node:path');

const BACKEND_ROOT = path.resolve(__dirname, '..', '..');
const ENV_FILE_NAME = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';
const ENV_FILE_PATH = path.join(BACKEND_ROOT, ENV_FILE_NAME);

// Node >= 20.12 đọc được file .env mà không cần thư viện dotenv.
// Biến đã có sẵn trong môi trường sẽ không bị ghi đè.
if (fs.existsSync(ENV_FILE_PATH)) {
  process.loadEnvFile(ENV_FILE_PATH);
}

const nodeEnv = process.env.NODE_ENV || 'development';
const DEFAULT_LOG_LEVEL = nodeEnv === 'test' ? 'silent' : 'info';

const config = Object.freeze({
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
