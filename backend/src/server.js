const config = require('./config');
const logger = require('./utils/logger');
const { createApp } = require('./app');

config.assertRequiredConfig();

const app = createApp();

app.listen(config.port, () => {
  logger.info('server started', { port: config.port, env: config.nodeEnv });
});
