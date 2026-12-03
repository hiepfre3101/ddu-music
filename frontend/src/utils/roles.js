// Cùng thứ bậc với backend: follower < member < leader < media | event < admin
const ROLE_LEVELS = Object.freeze({
  follower: 1,
  member: 2,
  leader: 3,
  media: 4,
  event: 4,
  admin: 5,
});

export const ROLE_LABELS = Object.freeze({
  follower: 'Người theo dõi',
  member: 'Thành viên',
  leader: 'Trưởng nhóm',
  media: 'Ban Truyền thông',
  event: 'Ban Sự kiện',
  admin: 'Ban Chủ nhiệm',
});

export function hasMinRole(role, minRole) {
  const level = ROLE_LEVELS[role];
  const minLevel = ROLE_LEVELS[minRole];
  if (level === undefined || minLevel === undefined) return false;
  return level >= minLevel;
}
