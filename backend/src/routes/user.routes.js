const { Router } = require('express');
const userController = require('../controllers/user.controller');
const { optionalAuth, requireAuth } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { pageQuerySchema, userIdParamsSchema } = require('../validators/user.validator');

const router = Router();
const userIdParams = validate(userIdParamsSchema, 'params');

// FR-N2-07: hồ sơ (mọi người), theo dõi / bỏ theo dõi (đăng nhập)
router.get(
  '/:id',
  optionalAuth,
  userIdParams,
  validate(pageQuerySchema, 'query'),
  userController.getProfile,
);
router.post('/:id/follow', requireAuth, userIdParams, userController.followUser);
router.delete('/:id/follow', requireAuth, userIdParams, userController.unfollowUser);

module.exports = router;
