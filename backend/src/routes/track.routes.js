const { Router } = require('express');
const trackController = require('../controllers/track.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { requireMinRole } = require('../middlewares/role.middleware');
const { uploadAudio } = require('../middlewares/upload.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { ROLES } = require('../utils/roles');
const {
  createTrackSchema,
  trackIdParamsSchema,
  updateTrackSchema,
} = require('../validators/track.validator');

const router = Router();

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

module.exports = router;
