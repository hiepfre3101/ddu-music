import { describe, it, expect } from 'vitest';
import { validateLoginForm, validateRegisterForm } from './authValidation';

const VALID_REGISTER = { displayName: 'Minh Anh', email: 'minh@ddu.test', password: '12345678' };

describe('validateRegisterForm', () => {
  it('form hợp lệ → không có lỗi', () => {
    expect(validateRegisterForm(VALID_REGISTER)).toEqual({});
  });

  it('mật khẩu 7 ký tự → lỗi, 8 ký tự → hợp lệ', () => {
    expect(validateRegisterForm({ ...VALID_REGISTER, password: '1234567' }).password).toBe(
      'Mật khẩu phải có ít nhất 8 ký tự',
    );
    expect(
      validateRegisterForm({ ...VALID_REGISTER, password: '12345678' }).password,
    ).toBeUndefined();
  });

  it('email sai và tên hiển thị trống → báo lỗi từng trường', () => {
    const errors = validateRegisterForm({ ...VALID_REGISTER, email: 'abc', displayName: '   ' });

    expect(errors).toEqual({
      email: 'Email không hợp lệ',
      displayName: 'Vui lòng nhập tên hiển thị',
    });
  });

  it('tên hiển thị quá 100 ký tự → lỗi', () => {
    const errors = validateRegisterForm({ ...VALID_REGISTER, displayName: 'a'.repeat(101) });

    expect(errors.displayName).toMatch(/100 ký tự/);
  });
});

describe('validateLoginForm', () => {
  it('thiếu email và mật khẩu → báo cả hai', () => {
    expect(validateLoginForm({ email: '', password: '' })).toEqual({
      email: 'Vui lòng nhập email',
      password: 'Vui lòng nhập mật khẩu',
    });
  });

  it('đủ thông tin → không có lỗi', () => {
    expect(validateLoginForm({ email: 'a@ddu.test', password: 'x' })).toEqual({});
  });
});
