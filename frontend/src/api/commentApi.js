import { httpClient } from './httpClient';

// FR-N2-05: bình luận theo mốc thời gian
export function listComments(trackId) {
  return httpClient.get(`/tracks/${trackId}/comments`);
}

export function addComment(trackId, { content, timestampSec }) {
  return httpClient.post(`/tracks/${trackId}/comments`, { content, timestampSec });
}

export function deleteComment(commentId) {
  return httpClient.delete(`/comments/${commentId}`);
}
