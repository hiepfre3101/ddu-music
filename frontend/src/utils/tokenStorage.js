const TOKEN_KEY = 'ddu_music_hub_token';

// localStorage có thể không dùng được (chế độ riêng tư, bị chặn) — khi đó coi như chưa đăng nhập.
function getStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function getToken() {
  try {
    return getStorage()?.getItem(TOKEN_KEY) ?? null;
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    getStorage()?.setItem(TOKEN_KEY, token);
  } catch {
    // bỏ qua: token vẫn nằm trong store cho phiên hiện tại
  }
}

export function clearToken() {
  try {
    getStorage()?.removeItem(TOKEN_KEY);
  } catch {
    // bỏ qua
  }
}
