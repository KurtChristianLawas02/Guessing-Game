import { query } from '../config/database.js';
import { getPaginationParams, formatCurrency } from '../utils/helpers.js';
import { hashPassword, comparePasswords } from '../utils/password.js';

export const getProfile = async (req, res) => {
  try {
    const users = await query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const user = users[0];
    const wallets = await query('SELECT * FROM wallets WHERE user_id = ?', [req.user.id]);
    let adminRows = [];
    try {
      adminRows = await query('SELECT role FROM admins WHERE user_id = ? LIMIT 1', [req.user.id]);
    } catch (adminErr) {
      console.warn('[profile] admins table check failed:', adminErr.message);
    }
    const isAdmin = adminRows.length > 0;
    const adminRole = isAdmin ? adminRows[0].role : null;

    res.json({
      success: true,
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        phone: user.phone,
        country: user.country,
        city: user.city,
        dateOfBirth: user.date_of_birth,
        vipLevel: user.vip_level,
        profileImage: user.profile_image_url,
        status: user.status,
        emailVerified: user.email_verified,
        phoneVerified: user.phone_verified,
        isAdmin,
        adminRole,
        wallet: wallets.length > 0 ? {
          balance: wallets[0].balance,
          bonusBalance: wallets[0].bonus_balance,
          totalWinnings: wallets[0].total_winnings,
          totalLosses: wallets[0].total_losses,
        } : null,
        createdAt: user.created_at,
      },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get profile',
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone, country, city, dateOfBirth } = req.validatedData;

    await query(
      `UPDATE users SET first_name = ?, last_name = ?, phone = ?, country = ?, city = ?, date_of_birth = ?
       WHERE id = ?`,
      [firstName, lastName, phone, country, city, dateOfBirth, req.user.id]
    );

    res.json({
      success: true,
      message: 'Profile updated successfully',
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update profile',
    });
  }
};

export const getWallet = async (req, res) => {
  try {
    let wallets = await query('SELECT * FROM wallets WHERE user_id = ?', [req.user.id]);
    if (wallets.length === 0) {
      try {
        await query('INSERT INTO wallets (user_id, balance, bonus_balance) VALUES (?, 0, 0)', [req.user.id]);
      } catch (insertErr) {
        console.error('[wallet] auto-create failed:', insertErr.message);
        return res.status(500).json({
          success: false,
          message: 'Wallet not found and could not be created',
        });
      }
      wallets = await query('SELECT * FROM wallets WHERE user_id = ?', [req.user.id]);
    }

    if (wallets.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Wallet not found',
      });
    }

    const wallet = wallets[0];
    res.json({
      success: true,
      data: {
        id: wallet.id,
        balance: wallet.balance,
        bonusBalance: wallet.bonus_balance,
        totalWinnings: wallet.total_winnings,
        totalLosses: wallet.total_losses,
        currency: wallet.currency,
        formattedBalance: formatCurrency(wallet.balance, wallet.currency),
      },
    });
  } catch (error) {
    console.error('Get wallet error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get wallet',
    });
  }
};

export const getTransactionHistory = async (req, res) => {
  try {
    const { page, limit, type } = req.query;
    const { offset, limit: pageLimit } = getPaginationParams(page, limit);

    let sql = 'SELECT * FROM transactions WHERE user_id = ?';
    const params = [req.user.id];

    if (type) {
      sql += ' AND type = ?';
      params.push(type);
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(pageLimit, offset);

    const transactions = await query(sql, params);

    const countResult = await query('SELECT COUNT(*) as total FROM transactions WHERE user_id = ?', [
      req.user.id,
    ]);

    res.json({
      success: true,
      data: {
        transactions,
        pagination: {
          total: countResult[0].total,
          page: parseInt(page) || 1,
          limit: pageLimit,
          pages: Math.ceil(countResult[0].total / pageLimit),
        },
      },
    });
  } catch (error) {
    console.error('Get transaction history error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get transaction history',
    });
  }
};

export const getGameHistory = async (req, res) => {
  const { page, limit, gameId } = req.query;
  const { offset, limit: pageLimit } = getPaginationParams(page, limit);

  const emptyPayload = () => ({
    success: true,
    data: {
      bets: [],
      pagination: {
        total: 0,
        page: parseInt(page) || 1,
        limit: pageLimit,
        pages: 0,
      },
    },
  });

  try {
    let sql =
      'SELECT b.*, COALESCE(g.name, ?) as game_name FROM bets b LEFT JOIN games g ON b.game_id = g.id WHERE b.user_id = ?';
    const params = ['Unknown game', req.user.id];

    if (gameId) {
      sql += ' AND b.game_id = ?';
      params.push(gameId);
    }

    sql += ' ORDER BY b.created_at DESC LIMIT ? OFFSET ?';
    params.push(pageLimit, offset);

    let bets;
    try {
      bets = await query(sql, params);
    } catch (qErr) {
      console.warn('[game-history] list query failed (tables may be missing):', qErr.message);
      return res.json(emptyPayload());
    }

    let countResult;
    try {
      countResult = await query('SELECT COUNT(*) as total FROM bets WHERE user_id = ?', [req.user.id]);
    } catch (cErr) {
      console.warn('[game-history] count query failed:', cErr.message);
      return res.json(emptyPayload());
    }

    res.json({
      success: true,
      data: {
        bets,
        pagination: {
          total: countResult[0]?.total ?? 0,
          page: parseInt(page) || 1,
          limit: pageLimit,
          pages: Math.ceil((countResult[0]?.total ?? 0) / pageLimit) || 0,
        },
      },
    });
  } catch (error) {
    console.error('Get game history error:', error);
    return res.json(emptyPayload());
  }
};

export const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.validatedData;

    const users = await query('SELECT password FROM users WHERE id = ?', [req.user.id]);
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const isOldValid = await comparePasswords(oldPassword, users[0].password);
    if (!isOldValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    const hashedPassword = await hashPassword(newPassword);
    await query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.user.id]);

    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    console.error('Change password error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to change password',
    });
  }
};
