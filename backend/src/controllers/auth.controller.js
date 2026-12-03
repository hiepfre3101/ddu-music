const authService = require('../services/auth.service');
const { sendSuccess } = require('../utils/response');

async function register(req, res) {
  const result = await authService.register(req.validated.body);
  return sendSuccess(res, result, { status: 201 });
}

async function login(req, res) {
  const result = await authService.login(req.validated.body);
  return sendSuccess(res, result);
}

function getMe(req, res) {
  return sendSuccess(res, req.user);
}

module.exports = { register, login, getMe };
