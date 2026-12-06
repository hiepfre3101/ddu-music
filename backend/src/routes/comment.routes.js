const { Router } = require('express');
const interactionController = require('../controllers/interaction.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { commentIdParamsSchema } = require('../validators/comment.validator');

const router = Router();

// FR-N2-05: người viết, media, admin
router.delete(
  '/:id',
  requireAuth,
  validate(commentIdParamsSchema, 'params'),
  interactionController.deleteComment,
);

module.exports = router;
