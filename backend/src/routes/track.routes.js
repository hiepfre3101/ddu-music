const { Router } = require('express');
const interactionController = require('../controllers/interaction.controller');
const trackController = require('../controllers/track.controller');
const { optionalAuth, requireAuth } = require('../middlewares/auth.middleware');
const { requireMinRole } = require('../middlewares/role.middleware');
const { uploadAudio } = require('../middlewares/upload.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { ROLES } = require('../utils/roles');
const { createCommentSchema } = require('../validators/comment.validator');
const {
  createTrackSchema,
  listTracksQuerySchema,
  trackIdParamsSchema,
  updateTrackSchema,
} = require('../validators/track.validator');

const router = Router();

// FR-N2-02: khách vẫn xem được; có token thì thấy thêm bài nội bộ
router.get('/', optionalAuth, validate(listTracksQuerySchema, 'query'), trackController.listTracks);

// FR-N2-03: theo canViewTrack
router.get('/:id', optionalAuth, validate(trackIdParamsSchema, 'params'), trackController.getTrack);
router.post(
  '/:id/plays',
  optionalAuth,
  validate(trackIdParamsSchema, 'params'),
  trackController.recordPlay,
);

// FR-N2-01: multipart, file ở field "audio"; kiểm tra quyền trước khi nhận file
router.post(
  '/',
  requireAuth,
  requireMinRole(ROLES.MEMBER),
  uploadAudio,
  validate(createTrackSchema),
  trackController.uploadTrack,
);

// FR-N2-09
router.patch(
  '/:id',
  requireAuth,
  validate(trackIdParamsSchema, 'params'),
  validate(updateTrackSchema),
  trackController.updateTrack,
);
router.delete(
  '/:id',
  requireAuth,
  validate(trackIdParamsSchema, 'params'),
  trackController.deleteTrack,
);

// FR-N2-04: thích / bỏ thích
const trackIdParams = validate(trackIdParamsSchema, 'params');
router.post('/:id/likes', requireAuth, trackIdParams, interactionController.likeTrack);
router.delete('/:id/likes', requireAuth, trackIdParams, interactionController.unlikeTrack);

// FR-N2-05: bình luận theo mốc thời gian
router.get('/:id/comments', optionalAuth, trackIdParams, interactionController.listComments);
router.post(
  '/:id/comments',
  requireAuth,
  trackIdParams,
  validate(createCommentSchema),
  interactionController.addComment,
);

module.exports = router;
