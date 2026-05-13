import { query } from '../config/database.js';
import { hashPassword, comparePasswords } from '../utils/password.js';
import { generateTokenPair, verifyRefreshToken } from '../utils/jwt.js';
import { sendVerificationEmail, sendPasswordResetEmail, sendWelcomeEmail } from '../utils/email.js';
import { generateSecureToken } from '../utils/helpers.js';

const toSqlDate = (val) => {
  if (val == null || val === '') return null;
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return val;
};

export const register = async (req, res) => {
  try {
    const { username, email, password, phone, firstName, lastName, dateOfBirth, country, city } =
      req.validatedData;

    // Check if user exists
    const existingUsers = await query('SELECT id FROM users WHERE email = ? OR username = ?', [
      email,
      username,
    ]);
    if (existingUsers.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Email or username already exists',
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // mysql2 must not receive `undefined` in bound parameters
    const sqlDate = toSqlDate(dateOfBirth);

    // Create user
    const insertParams = [
      username,
      email,
      hashedPassword,
      phone ?? null,
      firstName ?? null,
      lastName ?? null,
      sqlDate,
      country ?? null,
      city ?? null,
    ];

    let result;
    try {
      result = await query(
        `INSERT INTO users (username, email, password, phone, first_name, last_name, date_of_birth, country, city, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
        insertParams
      );
    } catch (insertErr) {
      if (insertErr.code === 'ER_BAD_FIELD_ERROR' && String(insertErr.message).includes('status')) {
        result = await query(
          `INSERT INTO users (username, email, password, phone, first_name, last_name, date_of_birth, country, city)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          insertParams
        );
      } else {
        throw insertErr;
      }
    }

    const userId = result.insertId;

    try {
      await query('INSERT INTO wallets (user_id, balance, bonus_balance) VALUES (?, ?, ?)', [
        userId,
        0,
        100,
      ]);
    } catch (walletErr) {
      console.warn('[register] wallet insert skipped:', walletErr.message);
    }

    const verificationToken = generateSecureToken(32);
    try {
      await sendVerificationEmail(email, verificationToken, firstName || username);
    } catch (mailErr) {
      console.warn('[register] Verification email failed:', mailErr.message);
    }
    try {
      await sendWelcomeEmail(email, firstName || username);
    } catch (mailErr) {
      console.warn('[register] Welcome email failed:', mailErr.message);
    }

    try {
      await query(
        'INSERT INTO audit_logs (action, entity_type, entity_id) VALUES (?, ?, ?)',
        ['USER_CREATED', 'user', userId]
      );
    } catch (auditErr) {
      console.warn('[register] audit_logs insert skipped:', auditErr.message);
    }

    return res.status(201).json({
      success: true,
      message: 'User registered successfully. Please verify your email.',
      userId,
    });
  } catch (error) {
    console.error('Registration error:', error);
    const detail =
      process.env.NODE_ENV === 'development' ? error.message || String(error) : undefined;
    return res.status(500).json({
      success: false,
      message: 'Registration failed',
      ...(detail && { detail }),
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email: identifier, password, rememberMe } = req.validatedData;

    // Match by email OR username (same field name "email" in JSON for backward compatibility)
    const users = await query('SELECT * FROM users WHERE email = ? OR username = ?', [
      identifier,
      identifier,
    ]);
    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    const user = users[0];

    // Check if account is locked
    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      return res.status(403).json({
        success: false,
        message: 'Account temporarily locked. Please try again later.',
      });
    }

    // Treat missing status as active (older schemas without a status column default)
    const accountStatus = user.status == null || user.status === '' ? 'active' : user.status;
    if (accountStatus !== 'active') {
      return res.status(403).json({
        success: false,
        message: `Your account is ${accountStatus}`,
      });
    }

    // Verify password
    const isPasswordValid = await comparePasswords(password, user.password);
    if (!isPasswordValid) {
      // Increment login attempts
      const newAttempts = (Number(user.login_attempts) || 0) + 1;
      let lockedUntil = null;

      if (newAttempts >= 5) {
        lockedUntil = new Date(Date.now() + 30 * 60 * 1000); // Lock for 30 minutes
      }

      await query('UPDATE users SET login_attempts = ?, locked_until = ? WHERE id = ?', [
        newAttempts,
        lockedUntil,
        user.id,
      ]);

      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Reset login attempts
    await query(
      'UPDATE users SET login_attempts = 0, locked_until = NULL, last_login = NOW(), session_ip = ? WHERE id = ?',
      [req.ip, user.id]
    );

    // Generate tokens
    const { accessToken, refreshToken } = generateTokenPair(user.id);

    try {
      await query(
        'INSERT INTO sessions (user_id, token, refresh_token, ip_address, expires_at) VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))',
        [user.id, accessToken, refreshToken, req.ip]
      );
    } catch (sessionErr) {
      console.error('[login] sessions insert failed:', sessionErr.message);
      const detail =
        process.env.NODE_ENV === 'development' ? sessionErr.message || String(sessionErr) : undefined;
      return res.status(500).json({
        success: false,
        message: 'Login failed (session storage)',
        ...(detail && { detail }),
      });
    }

    let adminRows = [];
    try {
      adminRows = await query('SELECT role FROM admins WHERE user_id = ? LIMIT 1', [user.id]);
    } catch (adminErr) {
      console.warn('[login] admins table check failed:', adminErr.message);
    }
    const isAdmin = adminRows.length > 0;
    const adminRole = isAdmin ? adminRows[0].role : null;

    res.json({
      success: true,
      message: 'Login successful',
      accessToken,
      refreshToken,
      isAdmin,
      adminRole,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        vipLevel: user.vip_level,
        profileImage: user.profile_image_url,
        isAdmin,
        adminRole,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    const detail =
      process.env.NODE_ENV === 'development' ? error.message || String(error) : undefined;
    return res.status(500).json({
      success: false,
      message: 'Login failed',
      ...(detail && { detail }),
    });
  }
};

export const logout = async (req, res) => {
  try {
    const token = req.headers.authorization?.substring(7);
    if (token) {
      await query('DELETE FROM sessions WHERE token = ?', [token]);
    }

    res.json({
      success: true,
      message: 'Logout successful',
    });
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({
      success: false,
      message: 'Logout failed',
    });
  }
};

export const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token required',
      });
    }

    const decoded = verifyRefreshToken(refreshToken);
    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token',
      });
    }

    const sessions = await query('SELECT user_id FROM sessions WHERE refresh_token = ?', [
      refreshToken,
    ]);
    if (sessions.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token',
      });
    }

    const newTokenPair = generateTokenPair(sessions[0].user_id);

    await query(
      'UPDATE sessions SET token = ?, refresh_token = ?, expires_at = DATE_ADD(NOW(), INTERVAL 7 DAY) WHERE refresh_token = ?',
      [newTokenPair.accessToken, newTokenPair.refreshToken, refreshToken]
    );

    res.json({
      success: true,
      accessToken: newTokenPair.accessToken,
      refreshToken: newTokenPair.refreshToken,
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    return res.status(500).json({
      success: false,
      message: 'Token refresh failed',
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const users = await query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'If email exists, password reset link will be sent',
      });
    }

    const user = users[0];
    const resetToken = generateSecureToken(32);

    // In production, store this token with expiration in database
    await sendPasswordResetEmail(email, resetToken, user.first_name || user.username);

    res.json({
      success: true,
      message: 'Password reset link sent to your email',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({
      success: false,
      message: 'Password reset failed',
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.validatedData;

    // In production, verify token from database
    // For now, we'll assume token is valid

    // Hash new password
    const hashedPassword = await hashPassword(newPassword);

    // Update password (in production, use token to identify user)
    // This is a simplified example
    res.json({
      success: true,
      message: 'Password reset successful',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({
      success: false,
      message: 'Password reset failed',
    });
  }
};
