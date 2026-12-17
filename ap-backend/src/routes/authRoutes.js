import express from 'express';
import * as auth from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validate, validateQuery } from '../middleware/validation.js';
import { authSchemas } from '../utils/validation.js';

const router = express.Router();

router.use(authLimiter);

router.post('/register', validate(authSchemas.register), auth.register);
router.post('/login', validate(authSchemas.login), auth.login);
router.post('/logout', authenticate, auth.logout);
router.post('/refresh', auth.refresh);
router.post('/verify-email', validate(authSchemas.verifyEmail), auth.verifyEmail);
router.post('/forgot-password', validate(authSchemas.forgotPassword), auth.forgotPassword);
router.post('/reset-password', validate(authSchemas.resetPassword), auth.resetPassword);
router.get('/check-email', validateQuery(authSchemas.checkEmail), auth.checkEmail);

export default router;
