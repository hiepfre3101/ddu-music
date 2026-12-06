const { Router } = require('express');
const userController = require('../controllers/user.controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { pageQuerySchema } = require('../validators/user.validator');

const router = Router();

// FR-N2-08: bảng tin
router.get('/', requireAuth, validate(pageQuerySchema, 'query'), userController.getFeed);

module.exports = router;
