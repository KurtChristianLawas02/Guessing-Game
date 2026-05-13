import express from 'express';
import { register, login, logout, refreshToken, forgotPassword, resetPassword } from '../controllers/authController.js';
import { loginLimiter } from '../middleware/rateLimiter.js';
import { validateRequest, registerSchema, loginSchema, resetPasswordSchema } from '../validators/schemas.js';

const router = express.Router();

router.post('/register', validateRequest(registerSchema), register);
router.post('/login', loginLimiter, validateRequest(loginSchema), login);
router.post('/logout', logout);
router.post('/refresh-token', refreshToken);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', validateRequest(resetPasswordSchema), resetPassword);

export default router;
