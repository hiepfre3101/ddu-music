/** Vai trò người dùng có thỏa yêu cầu của route không (minRole: từ cấp X trở lên; roles: đúng danh sách). */
function isRoleAllowed({ minRole, roles }, auth) {
  if (minRole && !auth.hasRole(minRole)) return false;
  if (roles && !auth.hasAnyRole(roles)) return false;
  return true;
}

/**
 * Quyết định có cho vào route hay không, dựa trên meta của route:
 *   guestOnly    — chỉ cho khách (trang đăng nhập/đăng ký)
 *   requiresAuth — phải đăng nhập
 *   minRole      — phải đăng nhập và có vai trò từ minRole trở lên
 *   roles        — phải đăng nhập và có một trong các vai trò liệt kê
 * Trả về true (cho qua) hoặc vị trí cần chuyển hướng.
 */
export function resolveRouteAccess(to, auth) {
  const meta = to.meta ?? {};
  const needsAuth = Boolean(meta.requiresAuth || meta.minRole || meta.roles);
  if (meta.guestOnly && auth.isAuthenticated) return { name: 'home' };
  if (needsAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }
  if (!isRoleAllowed(meta, auth)) return { name: 'home' };
  return true;
}

/** Chỉ chấp nhận đường dẫn nội bộ ("/..."), chặn chuyển hướng ra trang ngoài ("//evil.com"). */
export function getSafeRedirect(redirect, fallback = '/') {
  if (typeof redirect !== 'string') return fallback;
  if (!redirect.startsWith('/') || redirect.startsWith('//')) return fallback;
  return redirect;
}
