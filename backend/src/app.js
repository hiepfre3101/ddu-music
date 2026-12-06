const express = require('express');
const config = require('./config');
const { requestLogger } = require('./middlewares/requestLogger.middleware');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');
const { apiRouter, API_PREFIX } = require('./routes');
const { LOCAL_PUBLIC_PREFIX } = require('./storage/local.storage');

const JSON_BODY_LIMIT = '1mb';

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  // Tin X-Forwarded-For từ proxy chạy cùng máy (Vite dev server, reverse proxy) để lấy IP thật của khách
  app.set('trust proxy', 'loopback');

  app.use(requestLogger);
  app.use(express.json({ limit: JSON_BODY_LIMIT }));

  // STORAGE_DRIVER=local: phục vụ file âm thanh (hỗ trợ Range request để tua)
  if (config.storageDriver === 'local') {
    app.use(LOCAL_PUBLIC_PREFIX, express.static(config.localStorageDir, { index: false }));
  }

  app.use(API_PREFIX, apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
