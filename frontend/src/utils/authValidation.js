// Kiểm tra form ở client trước khi gửi; server vẫn kiểm tra lại (zod).
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_DISPLAY_NAME_LENGTH = 100;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(email) {
  const value = email.trim();
  if (!value) return 'Vui lòng nhập email';
  if (!EMAIL_PATTERN.test(value)) return 'Email không hợp lệ';
  return '';
}

/** Trả về object { tenTruong: 'thông báo lỗi' }; rỗng nghĩa là hợp lệ. */
export function validateLoginForm({ email, password }) {
  const errors = {};
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  if (!password) errors.password = 'Vui lòng nhập mật khẩu';
  return errors;
}

export function validateRegisterForm({ displayName, email, password }) {
  const errors = {};
  const name = displayName.trim();
  if (!name) errors.displayName = 'Vui lòng nhập tên hiển thị';
  else if (name.length > MAX_DISPLAY_NAME_LENGTH) {
    errors.displayName = `Tên hiển thị không được quá ${MAX_DISPLAY_NAME_LENGTH} ký tự`;
  }
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Mật khẩu phải có ít nhất ${MIN_PASSWORD_LENGTH} ký tự`;
  }
  return errors;
}
