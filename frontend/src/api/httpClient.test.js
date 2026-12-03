import { afterEach, describe, it, expect, vi } from 'vitest';
import { attachAuthHeader, normalizeApiError, NETWORK_ERROR } from './httpClient';

describe('attachAuthHeader', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('có token trong localStorage → gắn header Authorization: Bearer', () => {
    vi.stubGlobal('localStorage', { getItem: () => 'jwt-abc' });

    const config = attachAuthHeader({ headers: {} });

    expect(config.headers.Authorization).toBe('Bearer jwt-abc');
  });

  it('không có token (hoặc không có localStorage) → không gắn header', () => {
    vi.stubGlobal('localStorage', undefined);

    expect(attachAuthHeader({ headers: {} }).headers).toEqual({});
  });
});

describe('normalizeApiError', () => {
  it('giữ nguyên code và message khi server trả đúng định dạng lỗi', () => {
    const error = {
      response: {
        status: 413,
        data: {
          success: false,
          error: { code: 'FILE_TOO_LARGE', message: 'File vượt quá dung lượng cho phép (15 MB)' },
        },
      },
    };

    expect(normalizeApiError(error)).toEqual({
      code: 'FILE_TOO_LARGE',
      message: 'File vượt quá dung lượng cho phép (15 MB)',
      status: 413,
    });
  });

  it('mất kết nối (không có response) → NETWORK_ERROR với status 0', () => {
    expect(normalizeApiError(new Error('Network Error'))).toEqual({ ...NETWORK_ERROR, status: 0 });
  });

  it('response không đúng định dạng (vd. 502 từ proxy) → NETWORK_ERROR, giữ status', () => {
    const error = { response: { status: 502, data: '<html>Bad Gateway</html>' } };

    expect(normalizeApiError(error)).toEqual({ ...NETWORK_ERROR, status: 502 });
  });
});
