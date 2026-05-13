import { query } from '../config/database.js';
import { getPaginationParams, generateReferenceId } from '../utils/helpers.js';

export const requestDeposit = async (req, res) => {
  try {
    const { amount, paymentMethod, description } = req.validatedData;

    const referenceNumber = generateReferenceId('DEP');

    const result = await query(
      `INSERT INTO deposit_requests (user_id, amount, payment_method, reference_number, notes)
       VALUES (?, ?, ?, ?, ?)`,
      [req.user.id, amount, paymentMethod, referenceNumber, description]
    );

    res.status(201).json({
      success: true,
      message: 'Deposit request created',
      data: {
        id: result.insertId,
        referenceNumber,
        amount,
        status: 'pending',
      },
    });
  } catch (error) {
    console.error('Request deposit error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create deposit request',
    });
  }
};

export const requestWithdrawal = async (req, res) => {
  try {
    const { amount, bankName, accountNumber, accountHolderName, notes } = req.validatedData;

    // Check wallet balance
    const wallets = await query('SELECT balance FROM wallets WHERE user_id = ?', [req.user.id]);
    if (wallets.length === 0 || wallets[0].balance < amount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient balance',
      });
    }

    const result = await query(
      `INSERT INTO withdrawal_requests (user_id, amount, bank_name, account_number, account_holder_name, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.id, amount, bankName, accountNumber, accountHolderName, notes]
    );

    // Deduct from wallet (pending)
    await query('UPDATE wallets SET balance = balance - ? WHERE user_id = ?', [amount, req.user.id]);

    res.status(201).json({
      success: true,
      message: 'Withdrawal request created',
      data: {
        id: result.insertId,
        amount,
        status: 'pending',
      },
    });
  } catch (error) {
    console.error('Request withdrawal error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create withdrawal request',
    });
  }
};

export const getDepositRequests = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const { offset, limit: pageLimit } = getPaginationParams(page, limit);

    const requests = await query(
      `SELECT * FROM deposit_requests WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [req.user.id, pageLimit, offset]
    );

    const countResult = await query('SELECT COUNT(*) as total FROM deposit_requests WHERE user_id = ?', [
      req.user.id,
    ]);

    res.json({
      success: true,
      data: {
        requests,
        pagination: {
          total: countResult[0].total,
          page: parseInt(page) || 1,
          limit: pageLimit,
          pages: Math.ceil(countResult[0].total / pageLimit),
        },
      },
    });
  } catch (error) {
    console.error('Get deposit requests error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get deposit requests',
    });
  }
};

export const getWithdrawalRequests = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const { offset, limit: pageLimit } = getPaginationParams(page, limit);

    const requests = await query(
      `SELECT * FROM withdrawal_requests WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [req.user.id, pageLimit, offset]
    );

    const countResult = await query('SELECT COUNT(*) as total FROM withdrawal_requests WHERE user_id = ?', [
      req.user.id,
    ]);

    res.json({
      success: true,
      data: {
        requests,
        pagination: {
          total: countResult[0].total,
          page: parseInt(page) || 1,
          limit: pageLimit,
          pages: Math.ceil(countResult[0].total / pageLimit),
        },
      },
    });
  } catch (error) {
    console.error('Get withdrawal requests error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get withdrawal requests',
    });
  }
};

export const transferBalance = async (req, res) => {
  try {
    const { recipientId, amount } = req.body;

    // Validate transfer amount
    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid amount',
      });
    }

    // Check sender balance
    const senderWallets = await query('SELECT balance FROM wallets WHERE user_id = ?', [req.user.id]);
    if (senderWallets.length === 0 || senderWallets[0].balance < amount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient balance',
      });
    }

    // Check recipient exists
    const recipientUsers = await query('SELECT id FROM users WHERE id = ?', [recipientId]);
    if (recipientUsers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Recipient not found',
      });
    }

    // Transfer balance
    await query('UPDATE wallets SET balance = balance - ? WHERE user_id = ?', [amount, req.user.id]);
    await query('UPDATE wallets SET balance = balance + ? WHERE user_id = ?', [amount, recipientId]);

    // Record transactions
    const referenceId = generateReferenceId('TRF');
    await query(
      `INSERT INTO transactions (user_id, type, amount, status, reference_id, description)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.id, 'transfer', -amount, 'completed', referenceId, `Transfer to user ${recipientId}`]
    );

    await query(
      `INSERT INTO transactions (user_id, type, amount, status, reference_id, description)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [recipientId, 'transfer', amount, 'completed', referenceId, `Transfer from user ${req.user.id}`]
    );

    res.json({
      success: true,
      message: 'Transfer successful',
      referenceId,
    });
  } catch (error) {
    console.error('Transfer balance error:', error);
    return res.status(500).json({
      success: false,
      message: 'Transfer failed',
    });
  }
};
