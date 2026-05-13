// Env configuration for frontend development
const env = {
  // API Configuration
  API_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  SOCKET_URL: import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000',
  
  // App Configuration
  APP_NAME: 'Gaming Platform',
  APP_VERSION: '1.0.0',
  
  // Wallet Configuration
  MIN_DEPOSIT: 10,
  MAX_DEPOSIT: 100000,
  MIN_WITHDRAWAL: 100,
  MAX_WITHDRAWAL: 50000,
  
  // Game Configuration
  GAMES: {
    COLOR_PREDICTION: {
      id: 1,
      name: 'Color Prediction',
      minBet: 10,
      maxBet: 10000,
      payout: 1.95,
      roundDuration: 120,
    },
    NUMBER_DRAW: {
      id: 2,
      name: 'Number Draw',
      minBet: 10,
      maxBet: 10000,
      payout: 9.5,
      roundDuration: 60,
    },
    CARD_GAME: {
      id: 3,
      name: 'Card Match',
      minBet: 20,
      maxBet: 5000,
      payout: 1.9,
      roundDuration: 90,
    },
    WHEEL_SPIN: {
      id: 4,
      name: 'Wheel Spin',
      minBet: 5,
      maxBet: 5000,
      payout: 2.5,
      roundDuration: 30,
    },
  },
  
  // Notification Settings
  NOTIFICATION_DURATION: 3000, // milliseconds
  
  // Pagination
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  
  // Features
  FEATURES: {
    TWO_FACTOR_AUTH: true,
    EMAIL_VERIFICATION: true,
    PHONE_VERIFICATION: true,
    RESPONSIBLE_GAMING: true,
    REFERRAL_PROGRAM: true,
    VIP_SYSTEM: true,
    ACHIEVEMENTS: true,
    LEADERBOARD: true,
  },
};

export default env;
