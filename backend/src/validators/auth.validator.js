const { z } = require('zod');

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 72; // bcrypt chỉ dùng 72 byte đầu
const MAX_DISPLAY_NAME_LENGTH = 100;

const emailField = z
  .string({ error: 'Vui lòng nhập email' })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: 'Email không hợp lệ' }));

const registerSchema = z.object({
  email: emailField,
  password: z
    .string({ error: 'Vui lòng nhập mật khẩu' })
    .min(MIN_PASSWORD_LENGTH, { error: `Mật khẩu phải có ít nhất ${MIN_PASSWORD_LENGTH} ký tự` })
    .max(MAX_PASSWORD_LENGTH, { error: `Mật khẩu không được quá ${MAX_PASSWORD_LENGTH} ký tự` }),
  displayName: z
    .string({ error: 'Vui lòng nhập tên hiển thị' })
    .trim()
    .min(1, { error: 'Vui lòng nhập tên hiển thị' })
    .max(MAX_DISPLAY_NAME_LENGTH, {
      error: `Tên hiển thị không được quá ${MAX_DISPLAY_NAME_LENGTH} ký tự`,
    }),
});

const loginSchema = z.object({
  email: emailField,
  password: z
    .string({ error: 'Vui lòng nhập mật khẩu' })
    .min(1, { error: 'Vui lòng nhập mật khẩu' }),
});

module.exports = { registerSchema, loginSchema, MIN_PASSWORD_LENGTH };
