const prisma = require('./prismaClient');

const OWNER_SELECT = Object.freeze({ select: { id: true, displayName: true, avatarUrl: true } });
const SUMMARY_INCLUDE = Object.freeze({ user: OWNER_SELECT, _count: { select: { tracks: true } } });

function findByOwner(userId) {
  return prisma.playlist.findMany({
    where: { userId },
    orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
    include: SUMMARY_INCLUDE,
  });
}

function findById(id) {
  return prisma.playlist.findUnique({ where: { id }, include: SUMMARY_INCLUDE });
}

/** Bài trong playlist theo thứ tự position, kèm thông tin bản thu + chủ bài. */
function findTracks(playlistId) {
  return prisma.playlistTrack.findMany({
    where: { playlistId },
    orderBy: [{ position: 'asc' }, { addedAt: 'asc' }],
    include: { track: { include: { user: OWNER_SELECT } } },
  });
}

function findTrackIds(playlistId) {
  return prisma.playlistTrack
    .findMany({ where: { playlistId }, select: { trackId: true } })
    .then((rows) => rows.map((row) => row.trackId));
}

function create(data) {
  return prisma.playlist.create({ data, include: SUMMARY_INCLUDE });
}

function updateById(id, data) {
  return prisma.playlist.update({ where: { id }, data, include: SUMMARY_INCLUDE });
}

function deleteById(id) {
  return prisma.playlist.delete({ where: { id } });
}

/**
 * Thêm bài vào cuối playlist trong một transaction (đếm, kiểm tra trùng, tính position).
 * Trả về 'DUPLICATE' | 'FULL' | 'ADDED'.
 */
function appendTrack({ playlistId, trackId, maxTracks }) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.playlistTrack.findUnique({
      where: { playlistId_trackId: { playlistId, trackId } },
    });
    if (existing) return 'DUPLICATE';
    const { _count: count, _max: max } = await tx.playlistTrack.aggregate({
      where: { playlistId },
      _count: true,
      _max: { position: true },
    });
    if (count >= maxTracks) return 'FULL';
    await tx.playlistTrack.create({
      data: { playlistId, trackId, position: (max.position ?? 0) + 1 },
    });
    await tx.playlist.update({ where: { id: playlistId }, data: { updatedAt: new Date() } });
    return 'ADDED';
  });
}

/** Trả về số dòng đã xóa (0 nếu bài không có trong playlist). */
async function removeTrack({ playlistId, trackId }) {
  const { count } = await prisma.playlistTrack.deleteMany({ where: { playlistId, trackId } });
  return count;
}

/** Ghi lại position = 1..n theo thứ tự trackIds, trong một transaction. */
function reorderTracks(playlistId, trackIds) {
  return prisma.$transaction([
    ...trackIds.map((trackId, index) =>
      prisma.playlistTrack.update({
        where: { playlistId_trackId: { playlistId, trackId } },
        data: { position: index + 1 },
      }),
    ),
    prisma.playlist.update({ where: { id: playlistId }, data: { updatedAt: new Date() } }),
  ]);
}

module.exports = {
  findByOwner,
  findById,
  findTracks,
  findTrackIds,
  create,
  updateById,
  deleteById,
  appendTrack,
  removeTrack,
  reorderTracks,
};
