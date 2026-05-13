import { randomBytes } from 'crypto';
import { v4 as uuidv4 } from 'uuid';

// Generate unique reference ID for transactions
export const generateReferenceId = (prefix = 'TXN') => {
  return `${prefix}-${Date.now()}-${uuidv4().substring(0, 8)}`;
};

// Generate random color
export const getRandomColor = (colors) => {
  return colors[Math.floor(Math.random() * colors.length)];
};

// Generate random number
export const getRandomNumber = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

// Calculate payout
export const calculatePayout = (betAmount, multiplier) => {
  return betAmount * multiplier;
};

// Format currency
export const formatCurrency = (amount, currency = 'PHP') => {
  return `${currency} ${parseFloat(amount).toFixed(2)}`;
};

// Paginate query
export const getPaginationParams = (page = 1, limit = 20, maxLimit = 100) => {
  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.min(parseInt(limit) || 20, maxLimit);
  const offset = (pageNum - 1) * limitNum;
  return { offset, limit: limitNum, page: pageNum };
};

// Calculate VIP level based on wagers
export const calculateVIPLevel = (lifetimeWagers) => {
  if (lifetimeWagers >= 1000000) return 'diamond';
  if (lifetimeWagers >= 200000) return 'platinum';
  if (lifetimeWagers >= 50000) return 'gold';
  if (lifetimeWagers >= 10000) return 'silver';
  return 'bronze';
};

// Fraud score calculation
export const calculateFraudScore = (userData) => {
  let score = 0;

  // Check for suspicious patterns
  if (userData.loginAttempts > 3) score += 20;
  if (userData.multipleAccountsFromSameIP) score += 30;
  if (userData.unusualBettingPattern) score += 25;
  if (userData.rapidWithdrawalAfterWin) score += 20;
  if (userData.velocityCheck) score += 15;

  return Math.min(score, 100);
};

// Generate numeric OTP (safe for typical 4–8 digit codes)
export const generateOTP = (length = 6) => {
  return Math.floor(Math.random() * Math.pow(10, length))
    .toString()
    .padStart(length, '0');
};

/** Cryptographically secure random string (e.g. email verification / reset tokens) */
export const generateSecureToken = (byteLength = 32) => {
  return randomBytes(byteLength).toString('hex');
};

// Mask email
export const maskEmail = (email) => {
  const [user, domain] = email.split('@');
  const maskedUser = user.substring(0, 2) + '*'.repeat(user.length - 2);
  return `${maskedUser}@${domain}`;
};

// Mask phone number
export const maskPhone = (phone) => {
  return phone.substring(0, 3) + '*'.repeat(phone.length - 6) + phone.substring(phone.length - 3);
};

// Check if user is admin
export const isAdmin = (user) => {
  return user && (user.role === 'admin' || user.role === 'super_admin');
};

// Check if user is super admin
export const isSuperAdmin = (user) => {
  return user && user.role === 'super_admin';
};
