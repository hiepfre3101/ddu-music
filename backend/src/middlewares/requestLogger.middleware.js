const { randomUUID } = require('node:crypto');
const logger = require('../utils/logger');

const REQUEST_ID_HEADER = 'X-Request-Id';
const NS_PER_MS = 1e6;

/**
 * Gán request id, trả về trong header X-Request-Id và ghi log khi response kết thúc:
 * request id, method, path, status, thời gian xử lý (ms).
 */
function requestLogger(req, res, next) {
  const startedAt = process.hrtime.bigint();
  req.id = randomUUID();
  res.setHeader(REQUEST_ID_HEADER, req.id);

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / NS_PER_MS;
    logger.info('request', {
      requestId: req.id,
      method: req.method,
      path: req.originalUrl.split('?')[0],
      status: res.statusCode,
      durationMs: Math.round(durationMs * 10) / 10,
    });
  });

  next();
}

module.exports = { requestLogger, REQUEST_ID_HEADER };
