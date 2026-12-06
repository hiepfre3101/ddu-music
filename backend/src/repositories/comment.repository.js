const prisma = require('./prismaClient');

const COMMENT_INCLUDE = Object.freeze({
  user: { select: { id: true, displayName: true, avatarUrl: true } },
});

/** Bình luận của một bài, xếp theo mốc thời gian rồi thời điểm viết. */
function findByTrack(trackId) {
  return prisma.trackComment.findMany({
    where: { trackId },
    orderBy: [{ timestampSec: 'asc' }, { createdAt: 'asc' }, { id: 'asc' }],
    include: COMMENT_INCLUDE,
  });
}

function findById(id) {
  return prisma.trackComment.findUnique({ where: { id } });
}

/** Thêm bình luận + tăng comment_count trong cùng transaction. */
async function create({ trackId, userId, content, timestampSec }) {
  const [comment] = await prisma.$transaction([
    prisma.trackComment.create({
      data: { trackId, userId, content, timestampSec },
      include: COMMENT_INCLUDE,
    }),
    prisma.track.update({ where: { id: trackId }, data: { commentCount: { increment: 1 } } }),
  ]);
  return comment;
}

/** Xóa bình luận + giảm comment_count trong cùng transaction. */
async function deleteById(comment) {
  await prisma.$transaction([
    prisma.trackComment.delete({ where: { id: comment.id } }),
    prisma.track.update({
      where: { id: comment.trackId },
      data: { commentCount: { decrement: 1 } },
    }),
  ]);
}

module.exports = { findByTrack, findById, create, deleteById };
