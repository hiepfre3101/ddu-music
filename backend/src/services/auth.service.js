const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const config = require('../config');
const AppError = require('../utils/AppError');
const { ROLES } = require('../utils/roles');
const userRepository = require('../repositories/user.repository');

const BCRYPT_COST = 10;
const JWT_ALGORITHM = 'HS256';
const PRISMA_UNIQUE_VIOLATION = 'P2002';

function getJwtSecret() {
  if (!config.jwtSecret) throw new Error('JWT_SECRET chưa được cấu hình');
  return config.jwtSecret;
}

function signToken(user) {
  return jwt.sign({ sub: String(user.id), role: user.role }, getJwtSecret(), {
    algorithm: JWT_ALGORITHM,
    expiresIn: config.jwtExpiresIn,
  });
}

/** FR-N1-01: đăng ký. Tài khoản mới luôn có vai trò follower. */
async function register({ email, password, displayName }) {
  if (await userRepository.existsByEmail(email)) {
    throw new AppError('EMAIL_EXISTS');
  }
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  const user = await userRepository
    .create({ email, passwordHash, displayName, role: ROLES.FOLLOWER })
    .catch((error) => {
      // Hai request đăng ký cùng email chạy song song: ràng buộc unique chặn request sau
      if (error.code === PRISMA_UNIQUE_VIOLATION) throw new AppError('EMAIL_EXISTS');
      throw error;
    });
  return { user, token: signToken(user) };
}

/** FR-N1-02: đăng nhập. Sai email hay sai mật khẩu đều trả cùng một lỗi. */
async function login({ email, password }) {
  const credentials = await userRepository.findCredentialsByEmail(email);
  const isMatch = credentials && (await bcrypt.compare(password, credentials.passwordHash));
  if (!isMatch) {
    throw new AppError('INVALID_CREDENTIALS');
  }
  const user = { ...credentials };
  delete user.passwordHash;
  return { user, token: signToken(user) };
}

/**
 * Xác thực JWT và lấy người dùng hiện tại từ CSDL
 * (để vai trò luôn mới nhất và tài khoản đã xóa không dùng được token cũ).
 */
async function authenticateToken(token) {
  let payload;
  try {
    payload = jwt.verify(token, getJwtSecret(), { algorithms: [JWT_ALGORITHM] });
  } catch (error) {
    const message =
      error.name === 'TokenExpiredError'
        ? 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại'
        : 'Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại';
    throw new AppError('UNAUTHORIZED', message);
  }
  const user = await userRepository.findById(Number(payload.sub));
  if (!user) {
    throw new AppError('UNAUTHORIZED', 'Tài khoản không còn tồn tại');
  }
  return user;
}

module.exports = { register, login, authenticateToken, signToken, BCRYPT_COST };
