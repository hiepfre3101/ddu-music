export const MAX_PLAYLIST_NAME_LENGTH = 100;

/** Trả về mảng mới sau khi chuyển phần tử ở `from` sang vị trí `to` (kéo thả / nút lên-xuống). */
export function moveItem(items, from, to) {
  const outOfRange = (index) => index < 0 || index >= items.length;
  if (from === to || outOfRange(from) || outOfRange(to)) return [...items];
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export function validatePlaylistName(name) {
  const trimmed = name.trim();
  if (!trimmed) return 'Vui lòng nhập tên playlist';
  if (trimmed.length > MAX_PLAYLIST_NAME_LENGTH) {
    return `Tên playlist không được quá ${MAX_PLAYLIST_NAME_LENGTH} ký tự`;
  }
  return '';
}
