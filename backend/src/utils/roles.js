/**
 * Thứ bậc vai trò: follower < member < leader < media | event < admin.
 * media và event ngang cấp nhau.
 */
const ROLES = Object.freeze({
  FOLLOWER: 'follower',
  MEMBER: 'member',
  LEADER: 'leader',
  MEDIA: 'media',
  EVENT: 'event',
  ADMIN: 'admin',
});

const ROLE_LEVELS = Object.freeze({
  follower: 1,
  member: 2,
  leader: 3,
  media: 4,
  event: 4,
  admin: 5,
});

/** true nếu `role` có cấp bằng hoặc cao hơn `minRole`. */
function hasMinRole(role, minRole) {
  const level = ROLE_LEVELS[role];
  const minLevel = ROLE_LEVELS[minRole];
  if (level === undefined || minLevel === undefined) return false;
  return level >= minLevel;
}

module.exports = { ROLES, ROLE_LEVELS, hasMinRole };
