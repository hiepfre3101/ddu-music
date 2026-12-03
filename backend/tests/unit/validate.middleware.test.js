const { validate } = require('../../src/middlewares/validate.middleware');
const { registerSchema } = require('../../src/validators/auth.validator');

function run(body) {
  const req = { body };
  const next = jest.fn();
  validate(registerSchema)(req, {}, next);
  return { req, err: next.mock.calls[0][0] };
}

describe('validate.middleware + auth.validator', () => {
  it('dữ liệu hợp lệ: chuẩn hóa email, cắt khoảng trắng tên, bỏ trường lạ', () => {
    const { req, err } = run({
      email: '  Minh.Anh@DDU.test ',
      password: '12345678',
      displayName: '  Minh Anh  ',
      role: 'admin',
    });

    expect(err).toBeUndefined();
    expect(req.validated.body).toEqual({
      email: 'minh.anh@ddu.test',
      password: '12345678',
      displayName: 'Minh Anh',
    });
  });

  it('dữ liệu sai: VALIDATION_ERROR với thông báo tiếng Việt', () => {
    const { err } = run({ email: 'x@ddu.test', password: '123', displayName: 'A' });

    expect(err.code).toBe('VALIDATION_ERROR');
    expect(err.message).toBe('Mật khẩu phải có ít nhất 8 ký tự');
  });

  it('tên hiển thị chỉ có khoảng trắng → VALIDATION_ERROR', () => {
    const { err } = run({ email: 'x@ddu.test', password: '12345678', displayName: '   ' });

    expect(err.code).toBe('VALIDATION_ERROR');
  });

  it('body rỗng (undefined) không làm sập middleware', () => {
    const { err } = run(undefined);

    expect(err.code).toBe('VALIDATION_ERROR');
  });
});
