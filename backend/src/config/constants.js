// Game Types
export const GAME_TYPES = {
  COLOR_PREDICTION: 'color_prediction',
  NUMBER_DRAW: 'number_draw',
  CARD_GAME: 'card_game',
  WHEEL_SPIN: 'wheel_spin',
};

// Bet Status
export const BET_STATUS = {
  PENDING: 'pending',
  WON: 'won',
  LOST: 'lost',
  CANCELLED: 'cancelled',
};

// Transaction Status
export const TRANSACTION_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  COMPLETED: 'completed',
};

// User Status
export const USER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
  BANNED: 'banned',
};

// VIP Levels
export const VIP_LEVELS = {
  BRONZE: 'bronze',
  SILVER: 'silver',
  GOLD: 'gold',
  PLATINUM: 'platinum',
  DIAMOND: 'diamond',
};

// Admin Roles
export const ADMIN_ROLES = {
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
};

// Reward Types
export const REWARD_TYPES = {
  DAILY_LOGIN: 'daily_login',
  REFERRAL: 'referral',
  VIP_BONUS: 'vip_bonus',
  ACHIEVEMENT: 'achievement',
  PROMOTION: 'promotion',
};

// API Response Messages
export const MESSAGES = {
  SUCCESS: 'Operation successful',
  ERROR: 'An error occurred',
  INVALID_CREDENTIALS: 'Invalid credentials',
  USER_NOT_FOUND: 'User not found',
  EMAIL_ALREADY_EXISTS: 'Email already exists',
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Forbidden',
  INSUFFICIENT_BALANCE: 'Insufficient balance',
  GAME_NOT_FOUND: 'Game not found',
  BET_LIMIT_EXCEEDED: 'Bet limit exceeded',
};

// Game Configurations
export const GAME_CONFIG = {
  COLOR_PREDICTION: {
    minBet: 10,
    maxBet: 10000,
    roundDuration: 2, // seconds
    colors: ['red', 'green', 'blue', 'purple', 'orange', 'yellow'],
    payout: 1.95,
  },
  NUMBER_DRAW: {
    minBet: 10,
    maxBet: 10000,
    roundDuration: 2,
    range: { min: 0, max: 99 },
    payout: 9.5,
  },
  CARD_GAME: {
    minBet: 20,
    maxBet: 5000,
    roundDuration: 2,
    payout: 1.9,
  },
  WHEEL_SPIN: {
    minBet: 5,
    maxBet: 5000,
    roundDuration: 2,
    segments: 8,
    payouts: [1, 2, 3, 2.5, 4, 1.5, 3.5, 2],
  },
};

// Rate Limiting
export const RATE_LIMITS = {
  LOGIN_ATTEMPTS: 5,
  LOGIN_WINDOW: 15 * 60 * 1000, // 15 minutes
  API_LIMIT: 100,
  API_WINDOW: 15 * 60 * 1000,
};

// Pagination
export const PAGINATION = {
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};
