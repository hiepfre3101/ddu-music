/**
 * Danh mục mã lỗi duy nhất của hệ thống.
 * Mỗi mã khai báo HTTP status và thông báo mặc định (tiếng Việt).
 * Khi thêm mã mới phải cập nhật bảng mã lỗi trong docs/api.md.
 */
const ERROR_CODES = Object.freeze({
  VALIDATION_ERROR: { status: 400, message: 'Dữ liệu không hợp lệ' },
  UNAUTHORIZED: { status: 401, message: 'Bạn cần đăng nhập để thực hiện thao tác này' },
  FORBIDDEN: { status: 403, message: 'Bạn không có quyền thực hiện thao tác này' },
  NOT_FOUND: { status: 404, message: 'Không tìm thấy tài nguyên' },
  EMAIL_EXISTS: { status: 409, message: 'Email đã được sử dụng' },
  INVALID_CREDENTIALS: { status: 401, message: 'Email hoặc mật khẩu không đúng' },
  FILE_REQUIRED: { status: 400, message: 'Vui lòng chọn file âm thanh' },
  FILE_TOO_LARGE: { status: 413, message: 'File vượt quá dung lượng cho phép (15 MB)' },
  UNSUPPORTED_FORMAT: { status: 415, message: 'Chỉ hỗ trợ file MP3, M4A hoặc WAV' },
  INVALID_TIMESTAMP: { status: 400, message: 'Mốc thời gian không hợp lệ' },
  ALREADY_LIKED: { status: 409, message: 'Bạn đã thích bản thu này' },
  DUPLICATE_TRACK_IN_PLAYLIST: { status: 409, message: 'Bản thu đã có trong playlist' },
  PLAYLIST_FULL: { status: 422, message: 'Playlist đã đạt tối đa 200 bài' },
  CANNOT_FOLLOW_SELF: { status: 400, message: 'Bạn không thể tự theo dõi chính mình' },
  TRACK_NOT_PENDING: { status: 409, message: 'Bản thu không ở trạng thái chờ duyệt' },
  INTERNAL_ERROR: { status: 500, message: 'Đã có lỗi xảy ra, vui lòng thử lại sau' },
});

module.exports = ERROR_CODES;
