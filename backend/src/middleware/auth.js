import { verifyAccessToken } from '../utils/jwt.js';
import { query } from '../config/database.js';

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided',
      });
    }

    const token = authHeader.substring(7);
    const decoded = verifyAccessToken(token);

    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token',
      });
    }

    // Fetch user from database
    const users = await query('SELECT * FROM users WHERE id = ?', [decoded.userId]);
    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'User not found',
      });
    }

    req.user = {
      id: users[0].id,
      email: users[0].email,
      username: users[0].username,
      status: users[0].status,
    };

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication error',
    });
  }
};

export const authorizeAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const admins = await query('SELECT * FROM admins WHERE user_id = ?', [req.user.id]);
    if (admins.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Admin access required',
      });
    }

    req.user.role = admins[0].role;
    next();
  } catch (error) {
    console.error('Authorization error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authorization error',
    });
  }
};

export const authorizeSuperAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const admins = await query('SELECT * FROM admins WHERE user_id = ? AND role = ?', [
      req.user.id,
      'super_admin',
    ]);
    if (admins.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Super admin access required',
      });
    }

    req.user.role = 'super_admin';
    next();
  } catch (error) {
    console.error('Authorization error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authorization error',
    });
  }
};

export const checkAccountStatus = async (req, res, next) => {
  try {
    if (!req.user) return next();

    const users = await query('SELECT status FROM users WHERE id = ?', [req.user.id]);
    if (users.length === 0) return next();

    const status = users[0].status;
    if (status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended',
      });
    }

    if (status === 'banned') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been banned',
      });
    }

    next();
  } catch (error) {
    console.error('Account status check error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to verify account status',
    });
  }
};
