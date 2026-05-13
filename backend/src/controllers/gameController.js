import { query } from '../config/database.js';
import { GAME_CONFIG, BET_STATUS } from '../config/constants.js';
import { calculatePayout, getPaginationParams, getRandomNumber, getRandomColor } from '../utils/helpers.js';

export const getGames = async (req, res) => {
  try {
    const games = await query('SELECT * FROM games WHERE status = ?', ['active']);

    res.json({
      success: true,
      data: games,
    });
  } catch (error) {
    console.warn('[games] list failed (table may be missing):', error.message);
    res.json({
      success: true,
      data: [],
    });
  }
};

export const getGameDetails = async (req, res) => {
  try {
    const { gameId } = req.params;

    const games = await query('SELECT * FROM games WHERE id = ?', [gameId]);
    if (games.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Game not found',
      });
    }

    const stats = await query(
      `SELECT COUNT(*) as totalRounds, SUM(total_bets) as totalBets, SUM(total_players) as totalPlayers 
       FROM game_rounds WHERE game_id = ?`,
      [gameId]
    );

    res.json({
      success: true,
      data: {
        ...games[0],
        stats: stats[0],
      },
    });
  } catch (error) {
    console.error('Get game details error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get game details',
    });
  }
};

export const getCurrentRound = async (req, res) => {
  try {
    const { gameId } = req.params;

    const rounds = await query(
      `SELECT * FROM game_rounds WHERE game_id = ? AND status = ? ORDER BY started_at DESC LIMIT 1`,
      [gameId, 'pending']
    );

    if (rounds.length === 0) {
      // Create new round
      const result = await query(
        `INSERT INTO game_rounds (game_id, round_number, status, started_at)
         VALUES (?, ?, ?, NOW())`,
        [gameId, 1, 'pending']
      );

      return res.json({
        success: true,
        data: {
          id: result.insertId,
          gameId,
          roundNumber: 1,
          status: 'pending',
          startedAt: new Date(),
        },
      });
    }

    res.json({
      success: true,
      data: rounds[0],
    });
  } catch (error) {
    console.error('Get current round error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get current round',
    });
  }
};

export const placeBet = async (req, res) => {
  try {
    const { gameId, roundId, amount, prediction } = req.validatedData;

    // Check game exists
    const games = await query('SELECT * FROM games WHERE id = ?', [gameId]);
    if (games.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Game not found',
      });
    }

    const game = games[0];

    // Validate bet amount
    if (amount < game.min_bet || amount > game.max_bet) {
      return res.status(400).json({
        success: false,
        message: `Bet amount must be between ${game.min_bet} and ${game.max_bet}`,
      });
    }

    // Check wallet balance
    const wallets = await query('SELECT balance FROM wallets WHERE user_id = ?', [req.user.id]);
    if (wallets.length === 0 || wallets[0].balance < amount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient balance',
      });
    }

    // Deduct from wallet
    await query('UPDATE wallets SET balance = balance - ? WHERE user_id = ?', [amount, req.user.id]);

    // Place bet
    const result = await query(
      `INSERT INTO bets (user_id, game_id, round_id, amount, prediction, result)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.id, gameId, roundId, amount, prediction, 'pending']
    );

    // Update round stats
    await query(
      `UPDATE game_rounds SET total_players = total_players + 1, total_bets = total_bets + ? WHERE id = ?`,
      [amount, roundId]
    );

    res.status(201).json({
      success: true,
      message: 'Bet placed successfully',
      data: {
        id: result.insertId,
        gameId,
        roundId,
        amount,
        prediction,
        result: 'pending',
      },
    });
  } catch (error) {
    console.error('Place bet error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to place bet',
    });
  }
};

export const getBetHistory = async (req, res) => {
  try {
    const { page, limit, gameId } = req.query;
    const { offset, limit: pageLimit } = getPaginationParams(page, limit);

    let sql = `SELECT b.*, g.name as game_name, gr.winning_number, gr.winning_color 
               FROM bets b 
               JOIN games g ON b.game_id = g.id 
               JOIN game_rounds gr ON b.round_id = gr.id
               WHERE b.user_id = ?`;
    const params = [req.user.id];

    if (gameId) {
      sql += ' AND b.game_id = ?';
      params.push(gameId);
    }

    sql += ' ORDER BY b.created_at DESC LIMIT ? OFFSET ?';
    params.push(pageLimit, offset);

    const bets = await query(sql, params);

    const countResult = await query('SELECT COUNT(*) as total FROM bets WHERE user_id = ?', [req.user.id]);

    res.json({
      success: true,
      data: {
        bets,
        pagination: {
          total: countResult[0].total,
          page: parseInt(page) || 1,
          limit: pageLimit,
          pages: Math.ceil(countResult[0].total / pageLimit),
        },
      },
    });
  } catch (error) {
    console.error('Get bet history error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get bet history',
    });
  }
};

export const getLeaderboard = async (req, res) => {
  try {
    const { timeframe = 'all', page = 1, limit = 100 } = req.query;
    const { offset, limit: pageLimit } = getPaginationParams(page, limit);

    let dateFilter = '';
    if (timeframe === 'daily') {
      dateFilter = "AND b.created_at > DATE_SUB(NOW(), INTERVAL 1 DAY)";
    } else if (timeframe === 'weekly') {
      dateFilter = "AND b.created_at > DATE_SUB(NOW(), INTERVAL 1 WEEK)";
    } else if (timeframe === 'monthly') {
      dateFilter = "AND b.created_at > DATE_SUB(NOW(), INTERVAL 1 MONTH)";
    }

    const leaderboard = await query(
      `SELECT u.id, u.username, u.profile_image_url,
              SUM(b.winnings) as totalWinnings,
              COUNT(b.id) as totalBets,
              SUM(CASE WHEN b.result = 'won' THEN 1 ELSE 0 END) as totalWins
       FROM users u
       LEFT JOIN bets b ON u.id = b.user_id ${dateFilter}
       GROUP BY u.id
       ORDER BY totalWinnings DESC
       LIMIT ? OFFSET ?`,
      [pageLimit, offset]
    );

    res.json({
      success: true,
      data: {
        leaderboard,
        timeframe,
        pagination: {
          page: parseInt(page),
          limit: pageLimit,
        },
      },
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get leaderboard',
    });
  }
};
