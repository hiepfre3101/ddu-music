import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import * as authApi from '@/api/authApi';
import { setUnauthorizedHandler } from '@/api/httpClient';
import { hasMinRole } from '@/utils/roles';
import * as tokenStorage from '@/utils/tokenStorage';

/** Trạng thái phiên đăng nhập: user + token, đồng bộ token với localStorage. */
function createSessionState() {
  const user = ref(null);
  const token = ref(tokenStorage.getToken());

  function setSession({ user: nextUser, token: nextToken }) {
    user.value = nextUser;
    token.value = nextToken;
    tokenStorage.setToken(nextToken);
  }

  function clearSession() {
    user.value = null;
    token.value = null;
    tokenStorage.clearToken();
  }

  return { user, token, setSession, clearSession };
}

/** hasRole: vai trò từ minRole trở lên; hasAnyRole: vai trò nằm trong danh sách. */
function createRoleChecks(user) {
  return {
    hasRole: (minRole) => Boolean(user.value) && hasMinRole(user.value.role, minRole),
    hasAnyRole: (roles) => Boolean(user.value) && roles.includes(user.value.role),
  };
}

export const useAuthStore = defineStore('auth', () => {
  const { user, token, setSession, clearSession } = createSessionState();
  const isAuthenticated = computed(() => Boolean(user.value && token.value));

  async function login(credentials) {
    const { data } = await authApi.login(credentials);
    setSession(data);
    return data.user;
  }

  async function register(payload) {
    const { data } = await authApi.register(payload);
    setSession(data);
    return data.user;
  }

  // Đăng xuất: JWT không lưu ở server nên chỉ cần xóa token phía client
  function logout() {
    clearSession();
  }

  /** Gọi khi mở ứng dụng: còn token thì lấy lại thông tin người dùng. */
  async function restoreSession() {
    if (!token.value) return;
    try {
      const { data } = await authApi.getMe();
      user.value = data;
    } catch (error) {
      if (error.code === 'UNAUTHORIZED') clearSession();
    }
  }

  setUnauthorizedHandler(clearSession);

  return {
    user,
    token,
    isAuthenticated,
    login,
    register,
    logout,
    restoreSession,
    ...createRoleChecks(user),
  };
});
