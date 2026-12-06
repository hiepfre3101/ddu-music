const playlistService = require('../services/playlist.service');
const { sendSuccess } = require('../utils/response');

// FR-N2-06: controller chỉ chuyển dữ liệu đã kiểm tra sang service
async function listMyPlaylists(req, res) {
  return sendSuccess(res, await playlistService.listMyPlaylists({ user: req.user }));
}

async function createPlaylist(req, res) {
  const playlist = await playlistService.createPlaylist({ user: req.user, ...req.validated.body });
  return sendSuccess(res, playlist, { status: 201 });
}

async function getPlaylist(req, res) {
  const playlist = await playlistService.getPlaylist({
    user: req.user,
    playlistId: req.validated.params.id,
  });
  return sendSuccess(res, playlist);
}

async function updatePlaylist(req, res) {
  const playlist = await playlistService.updatePlaylist({
    user: req.user,
    playlistId: req.validated.params.id,
    changes: req.validated.body,
  });
  return sendSuccess(res, playlist);
}

async function deletePlaylist(req, res) {
  const result = await playlistService.deletePlaylist({
    user: req.user,
    playlistId: req.validated.params.id,
  });
  return sendSuccess(res, result);
}

async function addTrack(req, res) {
  const playlist = await playlistService.addTrack({
    user: req.user,
    playlistId: req.validated.params.id,
    trackId: req.validated.body.trackId,
  });
  return sendSuccess(res, playlist, { status: 201 });
}

async function removeTrack(req, res) {
  const playlist = await playlistService.removeTrack({
    user: req.user,
    playlistId: req.validated.params.id,
    trackId: req.validated.params.trackId,
  });
  return sendSuccess(res, playlist);
}

async function reorderTracks(req, res) {
  const playlist = await playlistService.reorderTracks({
    user: req.user,
    playlistId: req.validated.params.id,
    trackIds: req.validated.body.trackIds,
  });
  return sendSuccess(res, playlist);
}

module.exports = {
  listMyPlaylists,
  createPlaylist,
  getPlaylist,
  updatePlaylist,
  deletePlaylist,
  addTrack,
  removeTrack,
  reorderTracks,
};
