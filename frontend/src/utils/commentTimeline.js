export const MAX_COMMENT_LENGTH = 500;
const COMMENT_MODERATOR_ROLES = Object.freeze(['media', 'admin']);

/** Vị trí dấu mốc trên thanh tiến trình, tính theo % (0–100). */
export function toMarkerPercent(timestampSec, durationSec) {
  if (!durationSec || durationSec <= 0) return 0;
  return Math.min(Math.max((timestampSec / durationSec) * 100, 0), 100);
}

/** Mốc thời gian gửi lên server: số giây nguyên trong [0, thời lượng]. */
export function toCommentTimestamp(currentTime, durationSec) {
  const seconds = Math.floor(Number(currentTime) || 0);
  return Math.min(Math.max(seconds, 0), Math.floor(durationSec || 0));
}

export function validateCommentContent(content) {
  const trimmed = content.trim();
  if (!trimmed) return 'Vui lòng nhập nội dung bình luận';
  if (trimmed.length > MAX_COMMENT_LENGTH) {
    return `Bình luận không được quá ${MAX_COMMENT_LENGTH} ký tự`;
  }
  return '';
}

/** FR-N2-05: người viết, media, admin được xóa. */
export function canDeleteComment(user, comment) {
  if (!user) return false;
  return comment.author.id === user.id || COMMENT_MODERATOR_ROLES.includes(user.role);
}
