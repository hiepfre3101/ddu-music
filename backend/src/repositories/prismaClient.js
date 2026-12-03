const { PrismaClient } = require('@prisma/client');
const config = require('../config');

// Dùng chung một PrismaClient cho toàn bộ repository.
// URL lấy từ config để khi NODE_ENV=test tự trỏ sang CSDL trong .env.test.
const prisma = new PrismaClient({ datasourceUrl: config.databaseUrl || undefined });

module.exports = prisma;
