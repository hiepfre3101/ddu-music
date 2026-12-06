export const MAX_FILE_SIZE_MB = 15;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
export const MAX_TITLE_LENGTH = 150;
export const MAX_DESCRIPTION_LENGTH = 1000;
export const ALLOWED_AUDIO_EXTENSIONS = Object.freeze(['mp3', 'm4a', 'wav']);

export const GENRE_LABELS = Object.freeze({
  pop: 'Pop',
  ballad: 'Ballad',
  rock: 'Rock',
  indie: 'Indie',
  acoustic: 'Acoustic',
  rap: 'Rap',
  edm: 'EDM',
  other: 'Khác',
});

export const INSTRUMENT_GROUP_LABELS = Object.freeze({
  vocal: 'Vocal',
  guitar: 'Guitar',
  piano: 'Piano',
  band: 'Ban nhạc',
  other: 'Khác',
});

export const VISIBILITY_LABELS = Object.freeze({
  public: 'Công khai (cần duyệt)',
  internal: 'Nội bộ CLB',
});

export const STATUS_LABELS = Object.freeze({
  pending: 'Chờ duyệt',
  approved: 'Đã duyệt',
  rejected: 'Bị từ chối',
  hidden: 'Đã ẩn',
});

function getExtension(fileName) {
  const dotIndex = fileName.lastIndexOf('.');
  return dotIndex === -1 ? '' : fileName.slice(dotIndex + 1).toLowerCase();
}

/** Kiểm tra file ngay ở client (server vẫn kiểm tra lại nội dung). Trả về '' nếu hợp lệ. */
export function validateAudioFile(file) {
  if (!file) return 'Vui lòng chọn file âm thanh';
  if (!ALLOWED_AUDIO_EXTENSIONS.includes(getExtension(file.name))) {
    return 'Chỉ hỗ trợ file MP3, M4A hoặc WAV';
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `File vượt quá dung lượng cho phép (${MAX_FILE_SIZE_MB} MB)`;
  }
  return '';
}

export function validateTrackForm({ title, description, genre, instrumentGroup, visibility }) {
  const errors = {};
  const trimmedTitle = title.trim();
  if (!trimmedTitle) errors.title = 'Vui lòng nhập tiêu đề';
  else if (trimmedTitle.length > MAX_TITLE_LENGTH) {
    errors.title = `Tiêu đề không được quá ${MAX_TITLE_LENGTH} ký tự`;
  }
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Mô tả không được quá ${MAX_DESCRIPTION_LENGTH} ký tự`;
  }
  if (!genre) errors.genre = 'Vui lòng chọn thể loại';
  if (!instrumentGroup) errors.instrumentGroup = 'Vui lòng chọn nhóm nhạc cụ';
  if (!visibility) errors.visibility = 'Vui lòng chọn phạm vi';
  return errors;
}

export const SORT_LABELS = Object.freeze({
  newest: 'Mới nhất',
  popular: 'Nhiều lượt nghe',
});

/** FR-N2-09: chủ bài hoặc admin được xóa bản thu (khớp track.service.deleteTrack). */
export function canDeleteTrack(user, track) {
  if (!user || !track) return false;
  return track.owner.id === user.id || user.role === 'admin';
}
