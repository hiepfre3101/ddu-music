const { sendSuccess } = require('../utils/response');

function getHealth(req, res) {
  return sendSuccess(res, { status: 'ok', uptimeSec: Math.round(process.uptime()) });
}

module.exports = { getHealth };
