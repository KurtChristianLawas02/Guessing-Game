import express from 'express';
import {
  getGames,
  getGameDetails,
  getCurrentRound,
  placeBet,
  getBetHistory,
  getLeaderboard,
} from '../controllers/gameController.js';
import { validateRequest, betSchema } from '../validators/schemas.js';
import { betLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.get('/', getGames);
router.get('/leaderboard', getLeaderboard);
// Static paths must be registered before `/:gameId` or Express will treat "history" as a game id.
router.get('/history', getBetHistory);
router.post('/bet', betLimiter, validateRequest(betSchema), placeBet);
router.get('/:gameId', getGameDetails);
router.get('/:gameId/round', getCurrentRound);

export default router;
