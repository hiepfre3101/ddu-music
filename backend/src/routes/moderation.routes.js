const { Router } = require('express');
const moderationController = require('../controllers/moderation.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { requireAnyRole } = require('../middlewares/role.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { ROLES } = require('../utils/roles');
const {
  moderationListQuerySchema,
  moderationReviewSchema,
  trackIdParamsSchema,
} = require('../validators/track.validator');

const router = Router();

// FR-N2-10: chỉ Ban Truyền thông (media) và admin
router.use(requireAuth, requireAnyRole(ROLES.MEDIA, ROLES.ADMIN));

router.get(
  '/tracks',
  validate(moderationListQuerySchema, 'query'),
  moderationController.listTracks,
);
router.patch(
  '/tracks/:id',
  validate(trackIdParamsSchema, 'params'),
  validate(moderationReviewSchema),
  moderationController.reviewTrack,
);

module.exports = router;
