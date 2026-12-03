const config = require('../config');

const LOG_LEVELS = Object.freeze({ debug: 10, info: 20, warn: 30, error: 40, silent: 100 });
const threshold = LOG_LEVELS[config.logLevel] ?? LOG_LEVELS.info;

/**
 * Ghi một dòng log dạng JSON. warn/error ra stderr, còn lại ra stdout.
 */
function writeLog(level, message, fields = {}) {
  if (LOG_LEVELS[level] < threshold) return;
  const line = JSON.stringify({ time: new Date().toISOString(), level, message, ...fields });
  const stream = LOG_LEVELS[level] >= LOG_LEVELS.warn ? process.stderr : process.stdout;
  stream.write(`${line}\n`);
}

module.exports = {
  debug: (message, fields) => writeLog('debug', message, fields),
  info: (message, fields) => writeLog('info', message, fields),
  warn: (message, fields) => writeLog('warn', message, fields),
  error: (message, fields) => writeLog('error', message, fields),
};
