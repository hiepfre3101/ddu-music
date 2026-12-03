/**
 * Chạy một lệnh (vd. prisma migrate deploy) với biến môi trường lấy từ .env.test.
 * Ví dụ: node scripts/withTestEnv.js prisma migrate deploy
 */
const { spawnSync } = require('node:child_process');

process.env.NODE_ENV = 'test';
require('../src/config'); // nạp .env.test vào process.env

if (!process.env.DATABASE_URL) {
  console.error(
    'Thiếu DATABASE_URL cho môi trường test. Hãy tạo backend/.env.test từ .env.test.example',
  );
  process.exit(1);
}

const [command, ...args] = process.argv.slice(2);
const result = spawnSync(command, args, {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: process.env,
});
process.exit(result.status ?? 1);
