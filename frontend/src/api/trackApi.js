import { httpClient } from './httpClient';

const UPLOAD_TIMEOUT_MS = 5 * 60 * 1000;

/**
 * FR-N2-01: tải bản thu (multipart, file ở field "audio").
 * onProgress nhận phần trăm 0–100.
 */
export function uploadTrack({ file, ...fields }, onProgress) {
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) formData.append(key, value);
  formData.append('audio', file);
  return httpClient.post('/tracks', formData, {
    timeout: UPLOAD_TIMEOUT_MS,
    onUploadProgress: (event) => {
      if (onProgress && event.total) onProgress(Math.round((event.loaded / event.total) * 100));
    },
  });
}

// FR-N2-09
export function updateTrack(id, changes) {
  return httpClient.patch(`/tracks/${id}`, changes);
}

export function deleteTrack(id) {
  return httpClient.delete(`/tracks/${id}`);
}

// FR-N2-02: { genre, instrumentGroup, sort, page }; bỏ tham số rỗng
export function listTracks(filters = {}) {
  const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
  return httpClient.get('/tracks', { params });
}

// FR-N2-03
export function getTrack(id) {
  return httpClient.get(`/tracks/${id}`);
}

export function recordPlay(id) {
  return httpClient.post(`/tracks/${id}/plays`);
}

// FR-N2-04
export function likeTrack(id) {
  return httpClient.post(`/tracks/${id}/likes`);
}

export function unlikeTrack(id) {
  return httpClient.delete(`/tracks/${id}/likes`);
}
