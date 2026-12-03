const { hasMinRole } = require('../../src/utils/roles');
const { requireMinRole, requireAnyRole } = require('../../src/middlewares/role.middleware');

const ALL_ROLES = ['follower', 'member', 'leader', 'media', 'event', 'admin'];

function runMiddleware(middleware, user) {
  const next = jest.fn();
  middleware({ user }, {}, next);
  return next.mock.calls[0][0];
}

describe('hasMinRole — thứ bậc follower < member < leader < media|event < admin', () => {
  it.each([
    ['follower', 'member', false],
    ['member', 'member', true],
    ['leader', 'member', true],
    ['event', 'member', true],
    ['member', 'leader', false],
    ['media', 'event', true],
    ['event', 'media', true],
    ['media', 'admin', false],
    ['admin', 'media', true],
    ['admin', 'admin', true],
  ])('%s có cấp từ %s trở lên: %s', (role, minRole, expected) => {
    expect(hasMinRole(role, minRole)).toBe(expected);
  });

  it('vai trò không hợp lệ → false', () => {
    expect(hasMinRole('superuser', 'follower')).toBe(false);
    expect(hasMinRole('admin', 'god')).toBe(false);
    expect(hasMinRole(undefined, 'follower')).toBe(false);
  });
});

describe('role.middleware', () => {
  it('requireMinRole("member"): follower bị FORBIDDEN, các vai trò còn lại được qua', () => {
    const middleware = requireMinRole('member');

    for (const role of ALL_ROLES) {
      const err = runMiddleware(middleware, { id: 1, role });
      if (role === 'follower') {
        expect(err.code).toBe('FORBIDDEN');
      } else {
        expect(err).toBeUndefined();
      }
    }
  });

  it('requireAnyRole("media", "admin"): chỉ media và admin được qua (event bị chặn)', () => {
    const middleware = requireAnyRole('media', 'admin');
    const allowed = ALL_ROLES.filter((role) => !runMiddleware(middleware, { id: 1, role }));

    expect(allowed).toEqual(['media', 'admin']);
  });

  it('chưa đăng nhập → UNAUTHORIZED', () => {
    expect(runMiddleware(requireMinRole('member'), null).code).toBe('UNAUTHORIZED');
    expect(runMiddleware(requireAnyRole('admin'), undefined).code).toBe('UNAUTHORIZED');
  });
});
