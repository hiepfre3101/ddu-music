const prisma = require('./prismaClient');

async function exists({ followerId, followingId }) {
  const follow = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId, followingId } },
    select: { followerId: true },
  });
  return Boolean(follow);
}

/** Theo dõi; đã theo dõi rồi thì giữ nguyên (idempotent). */
function create({ followerId, followingId }) {
  return prisma.follow.upsert({
    where: { followerId_followingId: { followerId, followingId } },
    create: { followerId, followingId },
    update: {},
  });
}

/** Bỏ theo dõi; chưa theo dõi thì không làm gì (idempotent). */
function remove({ followerId, followingId }) {
  return prisma.follow.deleteMany({ where: { followerId, followingId } });
}

function countFollowers(userId) {
  return prisma.follow.count({ where: { followingId: userId } });
}

async function findFollowingIds(followerId) {
  const rows = await prisma.follow.findMany({
    where: { followerId },
    select: { followingId: true },
  });
  return rows.map((row) => row.followingId);
}

module.exports = { exists, create, remove, countFollowers, findFollowingIds };
