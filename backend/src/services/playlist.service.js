const AppError = require('../utils/AppError');
const playlistRepository = require('../repositories/playlist.repository');
const { MAX_PLAYLIST_TRACKS } = require('../utils/playlistConstants');
const { toTrackDto } = require('../utils/trackPresenter');
const { canViewTrack } = require('./trackAccess.service');
const { findViewableTrackOrThrow } = require('./track.service');

function toPlaylistDto(playlist) {
  return {
    id: playlist.id,
    name: playlist.name,
    isPublic: playlist.isPublic,
    trackCount: playlist._count?.tracks ?? 0,
    createdAt: playlist.createdAt,
    updatedAt: playlist.updatedAt,
    owner: {
      id: playlist.user.id,
      displayName: playlist.user.displayName,
      avatarUrl: playlist.user.avatarUrl,
    },
  };
}

const isOwner = (user, playlist) => Boolean(user) && playlist.userId === user.id;
const notFound = () => new AppError('NOT_FOUND', 'Không tìm thấy playlist');

/** Xem được: chủ playlist, hoặc playlist công khai. Không xem được → NOT_FOUND. */
async function findViewablePlaylistOrThrow(user, playlistId) {
  const playlist = await playlistRepository.findById(playlistId);
  if (!playlist || !(playlist.isPublic || isOwner(user, playlist))) throw notFound();
  return playlist;
}

/** Thao tác chỉ dành cho chủ: playlist riêng tư của người khác → NOT_FOUND; công khai → FORBIDDEN. */
async function findOwnedPlaylistOrThrow(user, playlistId) {
  const playlist = await findViewablePlaylistOrThrow(user, playlistId);
  if (!isOwner(user, playlist)) {
    throw new AppError('FORBIDDEN', 'Chỉ chủ playlist được thực hiện thao tác này');
  }
  return playlist;
}

/** FR-N2-06: playlist của tôi. */
async function listMyPlaylists({ user }) {
  const playlists = await playlistRepository.findByOwner(user.id);
  return playlists.map(toPlaylistDto);
}

async function createPlaylist({ user, name, isPublic }) {
  return toPlaylistDto(await playlistRepository.create({ userId: user.id, name, isPublic }));
}

/** Chi tiết: chỉ trả những bài người xem có quyền xem (canViewTrack). */
async function getPlaylist({ user, playlistId }) {
  const playlist = await findViewablePlaylistOrThrow(user, playlistId);
  const rows = await playlistRepository.findTracks(playlistId);
  const tracks = rows
    .filter((row) => canViewTrack(user, row.track))
    .map((row) => ({ ...toTrackDto(row.track), position: row.position, addedAt: row.addedAt }));
  return { ...toPlaylistDto(playlist), tracks };
}

async function updatePlaylist({ user, playlistId, changes }) {
  await findOwnedPlaylistOrThrow(user, playlistId);
  return toPlaylistDto(await playlistRepository.updateById(playlistId, changes));
}

async function deletePlaylist({ user, playlistId }) {
  await findOwnedPlaylistOrThrow(user, playlistId);
  await playlistRepository.deleteById(playlistId);
  return { id: playlistId };
}

/** Tối đa 200 bài, không thêm trùng; chỉ thêm được bài mà chủ playlist xem được. */
async function addTrack({ user, playlistId, trackId }) {
  await findOwnedPlaylistOrThrow(user, playlistId);
  await findViewableTrackOrThrow(user, trackId);
  const result = await playlistRepository.appendTrack({
    playlistId,
    trackId,
    maxTracks: MAX_PLAYLIST_TRACKS,
  });
  if (result === 'DUPLICATE') throw new AppError('DUPLICATE_TRACK_IN_PLAYLIST');
  if (result === 'FULL') throw new AppError('PLAYLIST_FULL');
  return getPlaylist({ user, playlistId });
}

async function removeTrack({ user, playlistId, trackId }) {
  await findOwnedPlaylistOrThrow(user, playlistId);
  const removed = await playlistRepository.removeTrack({ playlistId, trackId });
  if (removed === 0) throw new AppError('NOT_FOUND', 'Bản thu không có trong playlist');
  return getPlaylist({ user, playlistId });
}

/** trackIds phải là hoán vị đúng của các bài hiện có trong playlist. */
async function reorderTracks({ user, playlistId, trackIds }) {
  await findOwnedPlaylistOrThrow(user, playlistId);
  const current = await playlistRepository.findTrackIds(playlistId);
  const isPermutation =
    trackIds.length === current.length && current.every((id) => trackIds.includes(id));
  if (!isPermutation) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Danh sách sắp xếp phải gồm đúng các bài đang có trong playlist',
    );
  }
  await playlistRepository.reorderTracks(playlistId, trackIds);
  return getPlaylist({ user, playlistId });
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
