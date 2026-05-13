import { query } from '../config/database.js';
import { getPaginationParams } from '../utils/helpers.js';

const safeNumber = (v, fallback = 0) => {
  if (v == null) return fallback;
  const n = typeof v === 'bigint' ? Number(v) : Number(v);
  return Number.isFinite(n) ? n : fallback;
};

export const getDashboardStats = async (req, res) => {
  try {
    let userGrowth = [];
    let totalUsers = 0;

    try {
      userGrowth = await query(
        `SELECT COUNT(*) as total, DATE(COALESCE(created_at, CURRENT_TIMESTAMP)) as date 
         FROM users 
         GROUP BY DATE(COALESCE(created_at, CURRENT_TIMESTAMP)) 
         ORDER BY date DESC 
         LIMIT 30`
      );
    } catch (e) {
      console.warn('[admin/dashboard] userGrowth query:', e.message);
    }

    try {
      const rows = await query('SELECT COUNT(*) as c FROM users');
      totalUsers = safeNumber(rows[0]?.c, 0);
    } catch (e) {
      console.warn('[admin/dashboard] totalUsers query:', e.message);
    }

    let revenue = { totalDeposits: 0, depositCount: 0 };
    try {
      const revenueStats = await query(
        `SELECT SUM(amount) as totalDeposits, COUNT(*) as depositCount
         FROM transactions WHERE type = 'deposit' AND status = 'completed'`
      );
      const row = revenueStats[0] || {};
      revenue = {
        totalDeposits: safeNumber(row.totalDeposits, 0),
        depositCount: safeNumber(row.depositCount, 0),
      };
    } catch (e) {
      console.warn('[admin/dashboard] revenue query (table may be missing):', e.message);
    }

    let active = { activeToday: 0 };
    try {
      const activeStats = await query(
        `SELECT COUNT(DISTINCT user_id) as activeToday
         FROM bets WHERE DATE(created_at) = CURDATE()`
      );
      active = { activeToday: safeNumber(activeStats[0]?.activeToday, 0) };
    } catch (e) {
      console.warn('[admin/dashboard] active query (table may be missing):', e.message);
    }

    let withdrawals = { totalWithdrawals: 0, withdrawalCount: 0 };
    try {
      const withdrawalStats = await query(
        `SELECT SUM(amount) as totalWithdrawals, COUNT(*) as withdrawalCount
         FROM transactions WHERE type = 'withdrawal' AND status = 'completed'`
      );
      const row = withdrawalStats[0] || {};
      withdrawals = {
        totalWithdrawals: safeNumber(row.totalWithdrawals, 0),
        withdrawalCount: safeNumber(row.withdrawalCount, 0),
      };
    } catch (e) {
      console.warn('[admin/dashboard] withdrawals query (table may be missing):', e.message);
    }

    const normalizedGrowth = (userGrowth || []).map((row) => ({
      date: row.date,
      total: safeNumber(row.total, 0),
    }));

    res.json({
      success: true,
      data: {
        totalUsers,
        userGrowth: normalizedGrowth,
        revenue,
        active,
        withdrawals,
      },
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get dashboard stats',
    });
  }
};

export const getUsers = async (req, res) => {
  try {
    const { page, limit, status, vipLevel, search } = req.query;
    const { offset, limit: pageLimit } = getPaginationParams(page, limit);

    let sql = 'SELECT id, username, email, vip_level, status, created_at FROM users WHERE 1=1';
    const params = [];

    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    if (vipLevel) {
      sql += ' AND vip_level = ?';
      params.push(vipLevel);
    }

    if (search) {
      sql += ' AND (username LIKE ? OR email LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }

    sql += ' ORDER BY id DESC LIMIT ? OFFSET ?';
    params.push(pageLimit, offset);

    const users = await query(sql, params);

    let countSql = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
    const countParams = [];
    if (status) {
      countSql += ' AND status = ?';
      countParams.push(status);
    }
    if (vipLevel) {
      countSql += ' AND vip_level = ?';
      countParams.push(vipLevel);
    }
    if (search) {
      countSql += ' AND (username LIKE ? OR email LIKE ?)';
      const searchTerm = `%${search}%`;
      countParams.push(searchTerm, searchTerm);
    }
    const countResult = await query(countSql, countParams);

    res.json({
      success: true,
      data: {
        users: users.map((u) => ({
          id: safeNumber(u.id, u.id),
          username: u.username,
          email: u.email,
          vip_level: u.vip_level,
          status: u.status,
          created_at: u.created_at,
        })),
        pagination: {
          total: safeNumber(countResult[0]?.total, 0),
          page: parseInt(page) || 1,
          limit: pageLimit,
          pages: Math.ceil(safeNumber(countResult[0]?.total, 0) / pageLimit) || 0,
        },
      },
    });
  } catch (error) {
    console.error('Get users error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get users',
    });
  }
};

export const suspendUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;

    await query('UPDATE users SET status = ? WHERE id = ?', ['suspended', userId]);

    // Audit log
    await query(
      'INSERT INTO audit_logs (admin_id, action, entity_type, entity_id, new_value) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, 'USER_SUSPENDED', 'user', userId, JSON.stringify({ reason })]
    );

    res.json({
      success: true,
      message: 'User suspended successfully',
    });
  } catch (error) {
    console.error('Suspend user error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to suspend user',
    });
  }
};

export const banUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;

    await query('UPDATE users SET status = ? WHERE id = ?', ['banned', userId]);

    // Audit log
    await query(
      'INSERT INTO audit_logs (admin_id, action, entity_type, entity_id, new_value) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, 'USER_BANNED', 'user', userId, JSON.stringify({ reason })]
    );

    res.json({
      success: true,
      message: 'User banned successfully',
    });
  } catch (error) {
    console.error('Ban user error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to ban user',
    });
  }
};

export const approveDeposit = async (req, res) => {
  try {
    const { depositRequestId } = req.params;
    const { notes } = req.body;

    const requests = await query('SELECT * FROM deposit_requests WHERE id = ?', [depositRequestId]);
    if (requests.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Deposit request not found',
      });
    }

    const depositRequest = requests[0];

    // Update request
    await query(
      'UPDATE deposit_requests SET status = ?, approved_by = ?, admin_notes = ?, approved_at = NOW() WHERE id = ?',
      ['approved', req.user.id, notes, depositRequestId]
    );

    // Add to wallet
    await query('UPDATE wallets SET balance = balance + ? WHERE user_id = ?', [
      depositRequest.amount,
      depositRequest.user_id,
    ]);

    // Create transaction
    await query(
      `INSERT INTO transactions (user_id, type, amount, status, reference_id, description, approved_by, approved_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        depositRequest.user_id,
        'deposit',
        depositRequest.amount,
        'completed',
        depositRequest.reference_number,
        'Deposit approved',
        req.user.id,
      ]
    );

    res.json({
      success: true,
      message: 'Deposit approved successfully',
    });
  } catch (error) {
    console.error('Approve deposit error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to approve deposit',
    });
  }
};

export const rejectDeposit = async (req, res) => {
  try {
    const { depositRequestId } = req.params;
    const { rejectionReason } = req.body;

    const requests = await query('SELECT * FROM deposit_requests WHERE id = ?', [depositRequestId]);
    if (requests.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Deposit request not found',
      });
    }

    // Update request
    await query(
      'UPDATE deposit_requests SET status = ?, rejected_by = ?, admin_notes = ?, rejected_at = NOW() WHERE id = ?',
      ['rejected', req.user.id, rejectionReason, depositRequestId]
    );

    res.json({
      success: true,
      message: 'Deposit rejected successfully',
    });
  } catch (error) {
    console.error('Reject deposit error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to reject deposit',
    });
  }
};

export const approveWithdrawal = async (req, res) => {
  try {
    const { withdrawalRequestId } = req.params;
    const { notes } = req.body;

    const requests = await query('SELECT * FROM withdrawal_requests WHERE id = ?', [withdrawalRequestId]);
    if (requests.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Withdrawal request not found',
      });
    }

    const withdrawalRequest = requests[0];

    // Update request
    await query(
      'UPDATE withdrawal_requests SET status = ?, approved_by = ?, admin_notes = ?, approved_at = NOW() WHERE id = ?',
      ['approved', req.user.id, notes, withdrawalRequestId]
    );

    res.json({
      success: true,
      message: 'Withdrawal approved successfully',
    });
  } catch (error) {
    console.error('Approve withdrawal error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to approve withdrawal',
    });
  }
};

export const rejectWithdrawal = async (req, res) => {
  try {
    const { withdrawalRequestId } = req.params;
    const { rejectionReason } = req.body;

    const requests = await query('SELECT * FROM withdrawal_requests WHERE id = ?', [withdrawalRequestId]);
    if (requests.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Withdrawal request not found',
      });
    }

    const withdrawalRequest = requests[0];

    // Update request
    await query(
      'UPDATE withdrawal_requests SET status = ?, rejected_by = ?, admin_notes = ?, rejected_at = NOW() WHERE id = ?',
      ['rejected', req.user.id, rejectionReason, withdrawalRequestId]
    );

    // Refund to wallet
    await query('UPDATE wallets SET balance = balance + ? WHERE user_id = ?', [
      withdrawalRequest.amount,
      withdrawalRequest.user_id,
    ]);

    res.json({
      success: true,
      message: 'Withdrawal rejected successfully',
    });
  } catch (error) {
    console.error('Reject withdrawal error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to reject withdrawal',
    });
  }
};

export const getPendingRequests = async (req, res) => {
  try {
    const { type, page, limit } = req.query;
    const { offset, limit: pageLimit } = getPaginationParams(page, limit);

    let depositRequests = [];
    let withdrawalRequests = [];

    if (!type || type === 'deposit') {
      depositRequests = await query(
        `SELECT 'deposit' as type, id, user_id, amount, status, created_at, reference_number
         FROM deposit_requests WHERE status = 'pending'
         ORDER BY created_at ASC LIMIT ? OFFSET ?`,
        [pageLimit, offset]
      );
    }

    if (!type || type === 'withdrawal') {
      withdrawalRequests = await query(
        `SELECT 'withdrawal' as type, id, user_id, amount, status, created_at
         FROM withdrawal_requests WHERE status = 'pending'
         ORDER BY created_at ASC LIMIT ? OFFSET ?`,
        [pageLimit, offset]
      );
    }

    const requests = [...depositRequests, ...withdrawalRequests].sort(
      (a, b) => new Date(a.created_at) - new Date(b.created_at)
    );

    res.json({
      success: true,
      data: {
        requests,
        pagination: {
          page: parseInt(page) || 1,
          limit: pageLimit,
        },
      },
    });
  } catch (error) {
    console.error('Get pending requests error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get pending requests',
    });
  }
};

export const getAuditLogs = async (req, res) => {
  try {
    const { page, limit, action } = req.query;
    const { offset, limit: pageLimit } = getPaginationParams(page, limit);

    let sql = 'SELECT * FROM audit_logs WHERE 1=1';
    const params = [];

    if (action) {
      sql += ' AND action = ?';
      params.push(action);
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(pageLimit, offset);

    const logs = await query(sql, params);

    res.json({
      success: true,
      data: {
        logs,
        pagination: {
          page: parseInt(page) || 1,
          limit: pageLimit,
        },
      },
    });
  } catch (error) {
    console.error('Get audit logs error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get audit logs',
    });
  }
};
