import express from 'express';
import {
  getDashboardStats,
  getUsers,
  suspendUser,
  banUser,
  approveDeposit,
  rejectDeposit,
  approveWithdrawal,
  rejectWithdrawal,
  getPendingRequests,
  getAuditLogs,
} from '../controllers/adminController.js';
import { authorizeAdmin } from '../middleware/auth.js';

const router = express.Router();

// Admin authorization required
router.use(authorizeAdmin);

// Dashboard
router.get('/dashboard', getDashboardStats);

// User Management
router.get('/users', getUsers);
router.put('/users/:userId/suspend', suspendUser);
router.put('/users/:userId/ban', banUser);

// Transaction Management
router.get('/requests/pending', getPendingRequests);
router.post('/deposits/:depositRequestId/approve', approveDeposit);
router.post('/deposits/:depositRequestId/reject', rejectDeposit);
router.post('/withdrawals/:withdrawalRequestId/approve', approveWithdrawal);
router.post('/withdrawals/:withdrawalRequestId/reject', rejectWithdrawal);

// Audit
router.get('/logs', getAuditLogs);

export default router;
