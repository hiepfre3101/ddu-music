import { httpClient } from './httpClient';

// FR-N2-10
export function listModerationTracks({ status = 'pending', page = 1 } = {}) {
  return httpClient.get('/moderation/tracks', { params: { status, page } });
}

export function reviewTrack(id, status) {
  return httpClient.patch(`/moderation/tracks/${id}`, { status });
}
