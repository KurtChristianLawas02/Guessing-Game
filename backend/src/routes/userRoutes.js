import express from 'express';
import {
  getProfile,
  updateProfile,
  getWallet,
  getTransactionHistory,
  getGameHistory,
  changePassword,
} from '../controllers/userController.js';
import { validateRequest, updateProfileSchema, changePasswordSchema } from '../validators/schemas.js';

const router = express.Router();

router.get('/profile', getProfile);
router.put('/profile', validateRequest(updateProfileSchema), updateProfile);
router.get('/wallet', getWallet);
router.get('/transactions', getTransactionHistory);
router.get('/game-history', getGameHistory);
router.put('/change-password', validateRequest(changePasswordSchema), changePassword);

export default router;
