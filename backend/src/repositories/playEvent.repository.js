const prisma = require('./prismaClient');

/** Đã có lượt nghe của người dùng (hoặc IP khách) cho bài này kể từ `since` chưa. */
async function existsSince({ trackId, userId, ipHash, since }) {
  const viewer = userId ? { userId } : { ipHash };
  const found = await prisma.playEvent.findFirst({
    where: { trackId, ...viewer, createdAt: { gte: since } },
    select: { id: true },
  });
  return Boolean(found);
}

/** Ghi lượt nghe và tăng play_count trong cùng transaction. Trả về play_count mới. */
async function recordPlay({ trackId, userId, ipHash }) {
  const [, track] = await prisma.$transaction([
    prisma.playEvent.create({ data: { trackId, userId, ipHash } }),
    prisma.track.update({
      where: { id: trackId },
      data: { playCount: { increment: 1 } },
      select: { playCount: true },
    }),
  ]);
  return track.playCount;
}

module.exports = { existsSince, recordPlay };
