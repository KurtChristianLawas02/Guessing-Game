import { getRandomNumber, getRandomColor, generateReferenceId } from '../utils/helpers.js';
import { query } from '../config/database.js';
import { GAME_CONFIG } from '../config/constants.js';

export const setupGameSockets = (io) => {
  const activeGames = new Map(); // Store active game data
  const userConnections = new Map(); // Track user socket connections

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Store user connection
    socket.on('user-join', (userId) => {
      userConnections.set(userId, socket.id);
      socket.userId = userId;
      socket.join(`user:${userId}`);
      
      // Notify user is online
      io.emit('player-online', { userId, timestamp: new Date() });
    });

    // Join game room
    socket.on('join-game', (gameId) => {
      socket.join(`game:${gameId}`);
      
      // Get current round data
      if (activeGames.has(gameId)) {
        const gameData = activeGames.get(gameId);
        socket.emit('game-state', gameData);
      }
      
      // Broadcast player joined
      io.to(`game:${gameId}`).emit('player-joined', {
        userId: socket.userId,
        gameId,
        timestamp: new Date(),
      });
    });

    // Leave game room
    socket.on('leave-game', (gameId) => {
      socket.leave(`game:${gameId}`);
      io.to(`game:${gameId}`).emit('player-left', {
        userId: socket.userId,
        gameId,
      });
    });

    // Place bet
    socket.on('place-bet', async (betData) => {
      try {
        const { gameId, roundId, amount, prediction } = betData;

        // Validate and place bet in database
        const games = await query('SELECT * FROM games WHERE id = ?', [gameId]);
        if (games.length === 0) {
          socket.emit('bet-error', { message: 'Game not found' });
          return;
        }

        const game = games[0];

        // Check balance
        const wallets = await query('SELECT balance FROM wallets WHERE user_id = ?', [socket.userId]);
        if (!wallets || wallets[0].balance < amount) {
          socket.emit('bet-error', { message: 'Insufficient balance' });
          return;
        }

        // Place bet
        await query('UPDATE wallets SET balance = balance - ? WHERE user_id = ?', [amount, socket.userId]);
        const result = await query(
          `INSERT INTO bets (user_id, game_id, round_id, amount, prediction, result)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [socket.userId, gameId, roundId, amount, prediction, 'pending']
        );

        // Update round
        await query(
          `UPDATE game_rounds SET total_players = total_players + 1, total_bets = total_bets + ? WHERE id = ?`,
          [amount, roundId]
        );

        // Broadcast bet placed
        io.to(`game:${gameId}`).emit('bet-placed', {
          userId: socket.userId,
          amount,
          prediction,
          timestamp: new Date(),
        });

        socket.emit('bet-success', {
          betId: result.insertId,
          amount,
          prediction,
        });
      } catch (error) {
        console.error('Bet error:', error);
        socket.emit('bet-error', { message: 'Failed to place bet' });
      }
    });

    // Game round started
    socket.on('round-start', async (gameData) => {
      const { gameId } = gameData;
      
      const roundStartData = {
        gameId,
        startTime: new Date(),
        countdownSeconds: GAME_CONFIG[`${gameData.gameType.toUpperCase()}`]?.roundDuration || 60,
      };

      activeGames.set(gameId, roundStartData);
      io.to(`game:${gameId}`).emit('round-started', roundStartData);
    });

    // Game round ended (server-side calculation)
    socket.on('round-complete', async (gameData) => {
      const { gameId, roundId, result } = gameData;

      try {
        // Get all bets for this round
        const bets = await query('SELECT * FROM bets WHERE round_id = ? AND result = ?', [roundId, 'pending']);

        // Calculate winners
        for (const bet of bets) {
          const isWinner = bet.prediction === result.winning || bet.prediction === result.winningNumber || bet.prediction === result.winningColor;
          const betResult = isWinner ? 'won' : 'lost';
          const winnings = isWinner ? bet.amount * result.multiplier : 0;

          // Update bet
          await query('UPDATE bets SET result = ?, winnings = ? WHERE id = ?', [betResult, winnings, bet.id]);

          // Update wallet
          if (isWinner) {
            await query('UPDATE wallets SET balance = balance + ? WHERE user_id = ?', [winnings, bet.user_id]);
            await query('UPDATE wallets SET total_winnings = total_winnings + ? WHERE user_id = ?', [
              winnings - bet.amount,
              bet.user_id,
            ]);

            // Notify winner
            io.to(`user:${bet.user_id}`).emit('bet-won', {
              betId: bet.id,
              amount: bet.amount,
              winnings,
              multiplier: result.multiplier,
            });
          } else {
            await query('UPDATE wallets SET total_losses = total_losses + ? WHERE user_id = ?', [bet.amount, bet.user_id]);

            // Notify loser
            io.to(`user:${bet.user_id}`).emit('bet-lost', {
              betId: bet.id,
              amount: bet.amount,
            });
          }
        }

        // Update round
        await query('UPDATE game_rounds SET result = ?, status = ?, ended_at = NOW() WHERE id = ?', [
          JSON.stringify(result),
          'completed',
          roundId,
        ]);

        // Broadcast round result
        io.to(`game:${gameId}`).emit('round-completed', {
          roundId,
          result,
          timestamp: new Date(),
        });

        activeGames.delete(gameId);
      } catch (error) {
        console.error('Round complete error:', error);
        io.to(`game:${gameId}`).emit('error', { message: 'Failed to complete round' });
      }
    });

    // Live notification
    socket.on('send-notification', async (notificationData) => {
      const { userId, type, title, message } = notificationData;

      // Save notification to database
      await query(
        `INSERT INTO notifications (user_id, type, title, message) VALUES (?, ?, ?, ?)`,
        [userId, type, title, message]
      );

      // Emit to user
      io.to(`user:${userId}`).emit('notification', {
        type,
        title,
        message,
        timestamp: new Date(),
      });
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
      userConnections.delete(socket.userId);
      io.emit('player-offline', { userId: socket.userId });
    });
  });
};
