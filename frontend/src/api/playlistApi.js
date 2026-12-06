import { httpClient } from './httpClient';

// FR-N2-06: playlist cá nhân
export const listMyPlaylists = () => httpClient.get('/playlists');
export const createPlaylist = (payload) => httpClient.post('/playlists', payload);
export const getPlaylist = (id) => httpClient.get(`/playlists/${id}`);
export const updatePlaylist = (id, changes) => httpClient.patch(`/playlists/${id}`, changes);
export const deletePlaylist = (id) => httpClient.delete(`/playlists/${id}`);
export const addPlaylistTrack = (id, trackId) =>
  httpClient.post(`/playlists/${id}/tracks`, { trackId });
export const removePlaylistTrack = (id, trackId) =>
  httpClient.delete(`/playlists/${id}/tracks/${trackId}`);
export const reorderPlaylistTracks = (id, trackIds) =>
  httpClient.put(`/playlists/${id}/tracks/order`, { trackIds });
