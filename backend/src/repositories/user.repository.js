const prisma = require('./prismaClient');

/** Các cột được phép trả ra ngoài — tuyệt đối không có password_hash (NFR-03). */
const PUBLIC_USER_SELECT = Object.freeze({
  id: true,
  email: true,
  displayName: true,
  avatarUrl: true,
  bio: true,
  role: true,
  instrumentGroup: true,
  createdAt: true,
});

/** Hồ sơ công khai (FR-N2-07): không có email, kèm số người theo dõi / đang theo dõi. */
function findProfileById(id) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      displayName: true,
      avatarUrl: true,
      bio: true,
      role: true,
      instrumentGroup: true,
      createdAt: true,
      _count: { select: { followers: true, following: true } },
    },
  });
}

function findById(id) {
  return prisma.user.findUnique({ where: { id }, select: PUBLIC_USER_SELECT });
}

function existsByEmail(email) {
  return prisma.user.count({ where: { email } }).then((count) => count > 0);
}

/** Chỉ dùng cho đăng nhập: trả về cả passwordHash để so khớp. */
function findCredentialsByEmail(email) {
  return prisma.user.findUnique({
    where: { email },
    select: { ...PUBLIC_USER_SELECT, passwordHash: true },
  });
}

function create(data) {
  return prisma.user.create({ data, select: PUBLIC_USER_SELECT });
}

module.exports = {
  findProfileById,
  PUBLIC_USER_SELECT,
  findById,
  existsByEmail,
  findCredentialsByEmail,
  create,
};
