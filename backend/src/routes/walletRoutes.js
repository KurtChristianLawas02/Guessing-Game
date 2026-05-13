import express from 'express';
import {
  requestDeposit,
  requestWithdrawal,
  getDepositRequests,
  getWithdrawalRequests,
  transferBalance,
} from '../controllers/walletController.js';
import { validateRequest, depositSchema, withdrawalSchema } from '../validators/schemas.js';
import { withdrawalLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/deposit', validateRequest(depositSchema), requestDeposit);
router.post('/withdrawal', withdrawalLimiter, validateRequest(withdrawalSchema), requestWithdrawal);
router.get('/deposits', getDepositRequests);
router.get('/withdrawals', getWithdrawalRequests);
router.post('/transfer', transferBalance);

export default router;
