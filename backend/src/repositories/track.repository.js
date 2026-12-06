const prisma = require('./prismaClient');

const TRACK_INCLUDE = Object.freeze({
  user: { select: { id: true, displayName: true, avatarUrl: true } },
});

function create(data) {
  return prisma.track.create({ data, include: TRACK_INCLUDE });
}

function findById(id) {
  return prisma.track.findUnique({ where: { id }, include: TRACK_INCLUDE });
}

function updateById(id, data) {
  return prisma.track.update({ where: { id }, data, include: TRACK_INCLUDE });
}

/** Xóa track; likes, comments, playlist_tracks, play_events bị xóa theo (onDelete: Cascade). */
function deleteById(id) {
  return prisma.track.delete({ where: { id } });
}

/** Một trang danh sách + tổng số bản ghi khớp điều kiện. */
async function findPage({ where, orderBy, skip, take }) {
  const [items, total] = await prisma.$transaction([
    prisma.track.findMany({ where, orderBy, skip, take, include: TRACK_INCLUDE }),
    prisma.track.count({ where }),
  ]);
  return { items, total };
}

module.exports = { create, findById, updateById, deleteById, findPage };
