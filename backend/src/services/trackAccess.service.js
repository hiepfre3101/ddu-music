const { ROLES, hasMinRole } = require('../utils/roles');
const { TRACK_STATUS, VISIBILITY } = require('../utils/trackConstants');

const FULL_ACCESS_ROLES = Object.freeze([ROLES.MEDIA, ROLES.ADMIN]);

function hasFullAccess(user) {
  return Boolean(user) && FULL_ACCESS_ROLES.includes(user.role);
}

function canSeeInternal(user) {
  return Boolean(user) && hasMinRole(user.role, ROLES.MEMBER);
}

/**
 * Quy tắc quyền xem bản thu (PLAN mục 3). `user` là null với khách.
 * 1. media, admin: xem tất cả
 * 2. chủ bài: luôn xem được bài của mình
 * 3. bài pending/rejected/hidden: chỉ 2 nhóm trên
 * 4. public + approved: ai cũng xem được
 * 5. internal + approved: từ member trở lên
 */
function canViewTrack(user, track) {
  if (hasFullAccess(user)) return true;
  if (user && track.userId === user.id) return true;
  if (track.status !== TRACK_STATUS.APPROVED) return false;
  if (track.visibility === VISIBILITY.PUBLIC) return true;
  return canSeeInternal(user);
}

/**
 * Điều kiện Prisma cho danh sách khám phá / bảng tin: chỉ bài đã duyệt mà người xem được phép xem.
 * Bài chưa duyệt (kể cả của chính mình) không lên danh sách chung.
 */
function buildListedTrackWhere(user) {
  const where = { status: TRACK_STATUS.APPROVED };
  if (!canSeeInternal(user)) where.visibility = VISIBILITY.PUBLIC;
  return where;
}

module.exports = { canViewTrack, buildListedTrackWhere };
