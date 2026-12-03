/**
 * Quyết định có cho vào route hay không, dựa trên meta của route:
 *   guestOnly   — chỉ cho khách (trang đăng nhập/đăng ký)
 *   requiresAuth — phải đăng nhập
 *   minRole     — phải đăng nhập và có vai trò từ minRole trở lên
 * Trả về true (cho qua) hoặc vị trí cần chuyển hướng.
 */
export function resolveRouteAccess(to, auth) {
  const { guestOnly, requiresAuth, minRole } = to.meta ?? {};
  if (guestOnly && auth.isAuthenticated) return { name: 'home' };
  if ((requiresAuth || minRole) && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }
  if (minRole && !auth.hasRole(minRole)) return { name: 'home' };
  return true;
}

/** Chỉ chấp nhận đường dẫn nội bộ ("/..."), chặn chuyển hướng ra trang ngoài ("//evil.com"). */
export function getSafeRedirect(redirect, fallback = '/') {
  if (typeof redirect !== 'string') return fallback;
  if (!redirect.startsWith('/') || redirect.startsWith('//')) return fallback;
  return redirect;
}
