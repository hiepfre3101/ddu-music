import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';

vi.mock('@/api/authApi', () => ({
  login: vi.fn(),
  register: vi.fn(),
  getMe: vi.fn(),
}));

import * as authApi from '@/api/authApi';
import { useAuthStore } from './authStore';

const TOKEN_KEY = 'ddu_music_hub_token';
const MEMBER = { id: 5, email: 'member1@ddu.test', displayName: 'Minh Anh', role: 'member' };

function createMemoryStorage() {
  const items = new Map();
  return {
    getItem: (key) => (items.has(key) ? items.get(key) : null),
    setItem: (key, value) => items.set(key, String(value)),
    removeItem: (key) => items.delete(key),
  };
}

describe('authStore', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage());
    vi.clearAllMocks();
    setActivePinia(createPinia());
  });

  it('login thành công: lưu user và token (cả vào localStorage)', async () => {
    authApi.login.mockResolvedValue({ success: true, data: { user: MEMBER, token: 'jwt-1' } });
    const store = useAuthStore();

    await store.login({ email: MEMBER.email, password: 'Ddu@12345' });

    expect(store.isAuthenticated).toBe(true);
    expect(store.user).toEqual(MEMBER);
    expect(localStorage.getItem(TOKEN_KEY)).toBe('jwt-1');
  });

  it('login thất bại: ném lỗi của API, không lưu phiên', async () => {
    authApi.login.mockRejectedValue({ code: 'INVALID_CREDENTIALS', message: 'Sai' });
    const store = useAuthStore();

    await expect(store.login({ email: 'x', password: 'y' })).rejects.toMatchObject({
      code: 'INVALID_CREDENTIALS',
    });
    expect(store.isAuthenticated).toBe(false);
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('logout: xóa user và token', async () => {
    authApi.register.mockResolvedValue({ success: true, data: { user: MEMBER, token: 'jwt-2' } });
    const store = useAuthStore();
    await store.register({ email: MEMBER.email, password: '12345678', displayName: 'Minh Anh' });

    store.logout();

    expect(store.isAuthenticated).toBe(false);
    expect(store.user).toBeNull();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('restoreSession: còn token hợp lệ thì lấy lại thông tin người dùng', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt-cu');
    authApi.getMe.mockResolvedValue({ success: true, data: MEMBER });
    const store = useAuthStore();

    await store.restoreSession();

    expect(store.isAuthenticated).toBe(true);
    expect(store.hasRole('member')).toBe(true);
    expect(store.hasRole('leader')).toBe(false);
  });

  it('restoreSession: token hết hạn (UNAUTHORIZED) → xóa phiên', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt-het-han');
    authApi.getMe.mockRejectedValue({ code: 'UNAUTHORIZED', message: 'Hết hạn' });
    const store = useAuthStore();

    await store.restoreSession();

    expect(store.isAuthenticated).toBe(false);
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('restoreSession: không có token thì không gọi API', async () => {
    const store = useAuthStore();

    await store.restoreSession();

    expect(authApi.getMe).not.toHaveBeenCalled();
  });
});
