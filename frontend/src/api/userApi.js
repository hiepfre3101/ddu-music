import { httpClient } from './httpClient';

// FR-N2-07: hồ sơ (kèm bài của họ, phân trang), theo dõi / bỏ theo dõi
export const getUserProfile = (id, page = 1) =>
  httpClient.get(`/users/${id}`, { params: { page } });
export const followUser = (id) => httpClient.post(`/users/${id}/follow`);
export const unfollowUser = (id) => httpClient.delete(`/users/${id}/follow`);

// FR-N2-08
export const getFeed = (page = 1) => httpClient.get('/feed', { params: { page } });
