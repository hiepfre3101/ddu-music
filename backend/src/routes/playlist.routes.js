const { Router } = require('express');
const playlistController = require('../controllers/playlist.controller');
const { optionalAuth, requireAuth } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const {
  addPlaylistTrackSchema,
  createPlaylistSchema,
  playlistIdParamsSchema,
  playlistTrackParamsSchema,
  reorderPlaylistSchema,
  updatePlaylistSchema,
} = require('../validators/playlist.validator');

const router = Router();
const playlistIdParams = validate(playlistIdParamsSchema, 'params');

// FR-N2-06: playlist cá nhân
router.get('/', requireAuth, playlistController.listMyPlaylists);
router.post('/', requireAuth, validate(createPlaylistSchema), playlistController.createPlaylist);

// GET: chủ playlist, hoặc mọi người nếu playlist công khai
router.get('/:id', optionalAuth, playlistIdParams, playlistController.getPlaylist);
router.patch(
  '/:id',
  requireAuth,
  playlistIdParams,
  validate(updatePlaylistSchema),
  playlistController.updatePlaylist,
);
router.delete('/:id', requireAuth, playlistIdParams, playlistController.deletePlaylist);

// Đặt route /tracks/order trước /tracks/:trackId (khác method nhưng giữ rõ ràng)
router.put(
  '/:id/tracks/order',
  requireAuth,
  playlistIdParams,
  validate(reorderPlaylistSchema),
  playlistController.reorderTracks,
);
router.post(
  '/:id/tracks',
  requireAuth,
  playlistIdParams,
  validate(addPlaylistTrackSchema),
  playlistController.addTrack,
);
router.delete(
  '/:id/tracks/:trackId',
  requireAuth,
  validate(playlistTrackParamsSchema, 'params'),
  playlistController.removeTrack,
);

module.exports = router;
