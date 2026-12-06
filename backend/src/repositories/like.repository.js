const prisma = require('./prismaClient');

async function exists({ userId, trackId }) {
  const like = await prisma.trackLike.findUnique({
    where: { userId_trackId: { userId, trackId } },
    select: { userId: true },
  });
  return Boolean(like);
}

/** Thích + tăng like_count trong cùng transaction. Trùng khóa chính → Prisma P2002. */
async function create({ userId, trackId }) {
  const [, track] = await prisma.$transaction([
    prisma.trackLike.create({ data: { userId, trackId } }),
    prisma.track.update({
      where: { id: trackId },
      data: { likeCount: { increment: 1 } },
      select: { likeCount: true },
    }),
  ]);
  return track.likeCount;
}

/** Bỏ thích + giảm like_count. Trả về null nếu chưa thích. */
function remove({ userId, trackId }) {
  return prisma.$transaction(async (tx) => {
    const { count } = await tx.trackLike.deleteMany({ where: { userId, trackId } });
    if (count === 0) return null;
    const track = await tx.track.update({
      where: { id: trackId },
      data: { likeCount: { decrement: 1 } },
      select: { likeCount: true },
    });
    return track.likeCount;
  });
}

module.exports = { exists, create, remove };
