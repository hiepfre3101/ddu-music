import { describe, it, expect } from 'vitest';
import { normalizeApiError, NETWORK_ERROR } from './httpClient';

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
