const prisma = require('../../src/repositories/prismaClient');
const { signToken } = require('../../src/services/auth.service');

/** Lấy JWT hợp lệ cho một tài khoản seed (vd. 'member1@ddu.test') mà không cần gọi API login. */
async function tokenForEmail(email) {
  const user = await prisma.user.findUniqueOrThrow({ where: { email } });
  return signToken(user);
}

function bearer(token) {
  return `Bearer ${token}`;
}

module.exports = { tokenForEmail, bearer };
