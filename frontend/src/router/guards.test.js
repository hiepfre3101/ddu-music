import { describe, it, expect } from 'vitest';
import { getSafeRedirect, resolveRouteAccess } from './guards';
import { hasMinRole } from '@/utils/roles';

function authAs(role) {
  return {
    isAuthenticated: Boolean(role),
    hasRole: (minRole) => Boolean(role) && hasMinRole(role, minRole),
    hasAnyRole: (roles) => Boolean(role) && roles.includes(role),
  };
}

const route = (meta, fullPath = '/x') => ({ meta, fullPath });

describe('resolveRouteAccess', () => {
  it('route công khai: khách và người đăng nhập đều vào được', () => {
    expect(resolveRouteAccess(route({}), authAs(null))).toBe(true);
    expect(resolveRouteAccess(route({}), authAs('member'))).toBe(true);
  });

  it('trang đăng nhập (guestOnly): đã đăng nhập thì về trang chủ', () => {
    expect(resolveRouteAccess(route({ guestOnly: true }), authAs(null))).toBe(true);
    expect(resolveRouteAccess(route({ guestOnly: true }), authAs('follower'))).toEqual({
      name: 'home',
    });
  });

  it('requiresAuth: khách bị chuyển sang đăng nhập, giữ đường dẫn để quay lại', () => {
    const result = resolveRouteAccess(
      route({ requiresAuth: true }, '/playlists?tab=2'),
      authAs(null),
    );

    expect(result).toEqual({ name: 'login', query: { redirect: '/playlists?tab=2' } });
  });

  it('minRole member: follower bị chặn, member/leader/admin được vào', () => {
    const meta = { minRole: 'member' };

    expect(resolveRouteAccess(route(meta), authAs('follower'))).toEqual({ name: 'home' });
    expect(resolveRouteAccess(route(meta), authAs('member'))).toBe(true);
    expect(resolveRouteAccess(route(meta), authAs('leader'))).toBe(true);
    expect(resolveRouteAccess(route(meta), authAs('admin'))).toBe(true);
  });

  it('roles [media, admin] (trang duyệt bài): event và leader bị chặn', () => {
    const meta = { roles: ['media', 'admin'] };

    expect(resolveRouteAccess(route(meta), authAs('media'))).toBe(true);
    expect(resolveRouteAccess(route(meta), authAs('admin'))).toBe(true);
    expect(resolveRouteAccess(route(meta), authAs('event'))).toEqual({ name: 'home' });
    expect(resolveRouteAccess(route(meta), authAs('leader'))).toEqual({ name: 'home' });
    expect(resolveRouteAccess(route(meta), authAs(null)).name).toBe('login');
  });

  it('minRole với khách → chuyển sang đăng nhập', () => {
    expect(resolveRouteAccess(route({ minRole: 'member' }), authAs(null)).name).toBe('login');
  });
});

describe('getSafeRedirect', () => {
  it.each([
    ['/tracks/5', '/tracks/5'],
    [undefined, '/'],
    ['https://evil.example', '/'],
    ['//evil.example', '/'],
    [['/a', '/b'], '/'],
  ])('%s → %s', (input, expected) => {
    expect(getSafeRedirect(input)).toBe(expected);
  });
});
