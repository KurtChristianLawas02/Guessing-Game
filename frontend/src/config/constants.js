/**
 * Gaming Platform - Core Constants
 * Define all reusable constants used across the application
 */

export const APP_CONFIG = {
  APP_NAME: 'Gaming Platform',
  VERSION: '1.0.0',
  ENVIRONMENT: import.meta.env.MODE || 'development',
};

export const API_ENDPOINTS = {
  // Auth
  REGISTER: '/auth/register',
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  REFRESH_TOKEN: '/auth/refresh-token',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',

  // User
  USER_PROFILE: '/user/profile',
  UPDATE_PROFILE: '/user/profile',
  WALLET: '/user/wallet',
  TRANSACTIONS: '/user/transactions',
  GAME_HISTORY: '/user/game-history',
  CHANGE_PASSWORD: '/user/change-password',

  // Wallet
  DEPOSIT: '/wallet/deposit',
  WITHDRAWAL: '/wallet/withdrawal',
  DEPOSITS: '/wallet/deposits',
  WITHDRAWALS: '/wallet/withdrawals',
  TRANSFER: '/wallet/transfer',

  // Games
  GAMES: '/games',
  GAME_DETAILS: '/games/:gameId',
  CURRENT_ROUND: '/games/:gameId/round',
  PLACE_BET: '/games/bet',
  BET_HISTORY: '/games/history',
  LEADERBOARD: '/games/leaderboard',

  // Admin
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_USERS: '/admin/users',
  SUSPEND_USER: '/admin/users/:userId/suspend',
  BAN_USER: '/admin/users/:userId/ban',
  PENDING_REQUESTS: '/admin/requests/pending',
  APPROVE_DEPOSIT: '/admin/deposits/:id/approve',
  REJECT_DEPOSIT: '/admin/deposits/:id/reject',
  APPROVE_WITHDRAWAL: '/admin/withdrawals/:id/approve',
  REJECT_WITHDRAWAL: '/admin/withdrawals/:id/reject',
  AUDIT_LOGS: '/admin/logs',
};

export const GAME_TYPES = {
  COLOR_PREDICTION: 'color_prediction',
  NUMBER_DRAW: 'number_draw',
  CARD_GAME: 'card_game',
  WHEEL_SPIN: 'wheel_spin',
};

export const GAME_CONFIG = {
  color_prediction: {
    name: 'Color Prediction',
    icon: '🎨',
    minBet: 10,
    maxBet: 10000,
    payout: 1.95,
    roundDuration: 120,
    colors: ['red', 'green', 'blue', 'purple', 'orange', 'yellow'],
  },
  number_draw: {
    name: 'Number Draw',
    icon: '🎲',
    minBet: 10,
    maxBet: 10000,
    payout: 9.5,
    roundDuration: 60,
    range: { min: 0, max: 99 },
  },
  card_game: {
    name: 'Card Match',
    icon: '🃏',
    minBet: 20,
    maxBet: 5000,
    payout: 1.9,
    roundDuration: 90,
  },
  wheel_spin: {
    name: 'Wheel Spin',
    icon: '🎡',
    minBet: 5,
    maxBet: 5000,
    payout: 2.5,
    roundDuration: 30,
  },
};

export const USER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
  BANNED: 'banned',
};

export const VIP_LEVELS = {
  BRONZE: 'bronze',
  SILVER: 'silver',
  GOLD: 'gold',
  PLATINUM: 'platinum',
  DIAMOND: 'diamond',
};

export const VIP_CONFIG = {
  bronze: { minWagers: 0, bonus: 2, cashback: 0.5, dailyLimit: 50000 },
  silver: { minWagers: 10000, bonus: 3, cashback: 1, dailyLimit: 100000 },
  gold: { minWagers: 50000, bonus: 5, cashback: 1.5, dailyLimit: 500000 },
  platinum: { minWagers: 200000, bonus: 10, cashback: 2, dailyLimit: 1000000 },
  diamond: { minWagers: 1000000, bonus: 15, cashback: 3, dailyLimit: 5000000 },
};

export const TRANSACTION_TYPES = {
  DEPOSIT: 'deposit',
  WITHDRAWAL: 'withdrawal',
  BET: 'bet',
  WIN: 'win',
  REFUND: 'refund',
  BONUS: 'bonus',
  TRANSFER: 'transfer',
};

export const TRANSACTION_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  COMPLETED: 'completed',
};

export const BET_RESULTS = {
  PENDING: 'pending',
  WON: 'won',
  LOST: 'lost',
  CANCELLED: 'cancelled',
};

export const NOTIFICATION_TYPES = {
  INFO: 'info',
  SUCCESS: 'success',
  WARNING: 'warning',
  ERROR: 'error',
  BET_RESULT: 'bet_result',
  WITHDRAWAL: 'withdrawal',
  DEPOSIT: 'deposit',
};

export const ERROR_MESSAGES = {
  INVALID_CREDENTIALS: 'Invalid email or password',
  USER_NOT_FOUND: 'User not found',
  EMAIL_EXISTS: 'Email already registered',
  USERNAME_EXISTS: 'Username already taken',
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Forbidden',
  INSUFFICIENT_BALANCE: 'Insufficient balance',
  INVALID_AMOUNT: 'Invalid amount',
  GAME_NOT_FOUND: 'Game not found',
  BET_LIMIT_EXCEEDED: 'Bet limit exceeded',
  NETWORK_ERROR: 'Network error. Please try again.',
  SERVER_ERROR: 'Server error. Please try again later.',
};

export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful',
  REGISTER_SUCCESS: 'Registration successful. Please verify your email.',
  PROFILE_UPDATED: 'Profile updated successfully',
  PASSWORD_CHANGED: 'Password changed successfully',
  DEPOSIT_REQUESTED: 'Deposit request submitted',
  WITHDRAWAL_REQUESTED: 'Withdrawal request submitted',
  BET_PLACED: 'Bet placed successfully',
};

export const REGEX_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/,
  USERNAME: /^[a-zA-Z0-9_]{3,30}$/,
  PHONE: /^[0-9]{10,15}$/,
  URL: /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/,
};

export const CURRENCY = {
  CODE: 'PHP',
  SYMBOL: '₱',
  NAME: 'Philippine Peso',
};

export const PAGINATION = {
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

export const LOCAL_STORAGE_KEYS = {
  ACCESS_TOKEN: 'accessToken',
  REFRESH_TOKEN: 'refreshToken',
  USER: 'user',
  PREFERENCES: 'preferences',
  THEME: 'theme',
  LANGUAGE: 'language',
};

export const SOCKET_EVENTS = {
  // Connection
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  
  // User
  USER_JOIN: 'user-join',
  USER_ONLINE: 'player-online',
  USER_OFFLINE: 'player-offline',
  
  // Game
  JOIN_GAME: 'join-game',
  LEAVE_GAME: 'leave-game',
  GAME_STATE: 'game-state',
  ROUND_START: 'round-started',
  ROUND_COMPLETE: 'round-completed',
  
  // Bet
  PLACE_BET: 'place-bet',
  BET_SUCCESS: 'bet-success',
  BET_ERROR: 'bet-error',
  BET_WON: 'bet-won',
  BET_LOST: 'bet-lost',
  BET_PLACED: 'bet-placed',
  
  // Notification
  NOTIFICATION: 'notification',
  ERROR: 'error',
};

export const DEBOUNCE_DELAY = 300; // milliseconds
export const ANIMATION_DURATION = 0.3; // seconds
