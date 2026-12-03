import axios from 'axios';
import { getToken } from '@/utils/tokenStorage';

export const API_BASE_URL = '/api/v1';
const REQUEST_TIMEOUT_MS = 15000;

// Mã lỗi chỉ dùng ở client khi không nhận được response chuẩn từ server
export const NETWORK_ERROR = Object.freeze({
  code: 'NETWORK_ERROR',
  message: 'Không thể kết nối tới máy chủ. Vui lòng kiểm tra mạng và thử lại.',
});

/**
 * Chuẩn hóa lỗi axios về dạng { code, message, status }.
 * Nếu server trả đúng định dạng { success: false, error: { code, message } } thì giữ nguyên.
 */
export function normalizeApiError(error) {
  const status = error?.response?.status ?? 0;
  const apiError = error?.response?.data?.error;
  if (apiError?.code) {
    return { code: apiError.code, message: apiError.message, status };
  }
  return { ...NETWORK_ERROR, status };
}

let unauthorizedHandler = null;

/** authStore đăng ký hàm này để xóa phiên khi server báo token không còn hợp lệ. */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function attachAuthHeader(config) {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
});

httpClient.interceptors.request.use(attachAuthHeader);

// Thành công: trả về body { success, data, meta? }; lỗi: reject với lỗi đã chuẩn hóa
httpClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const apiError = normalizeApiError(error);
    if (apiError.code === 'UNAUTHORIZED') unauthorizedHandler?.(apiError);
    return Promise.reject(apiError);
  },
);
