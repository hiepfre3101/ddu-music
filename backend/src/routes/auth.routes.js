const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const { validate } = require('../middlewares/validate.middleware');
const { requireAuth } = require('../middlewares/auth.middleware');
const { registerSchema, loginSchema } = require('../validators/auth.validator');

const router = Router();

router.post('/register', validate(registerSchema), authController.register); // FR-N1-01
router.post('/login', validate(loginSchema), authController.login); // FR-N1-02
router.get('/me', requireAuth, authController.getMe); // FR-N1-02

module.exports = router;
