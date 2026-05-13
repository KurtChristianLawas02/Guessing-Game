-- Gaming Platform Database Schema
-- MySQL 5.7+ / MariaDB (XAMPP Compatible)

-- Create and use the database
CREATE DATABASE IF NOT EXISTS gaming_platform;
USE gaming_platform;

-- Users Table
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  first_name VARCHAR(50),
  last_name VARCHAR(50),
  date_of_birth DATE,
  country VARCHAR(50),
  city VARCHAR(50),
  status ENUM('active', 'inactive', 'suspended', 'banned') DEFAULT 'active',
  email_verified TINYINT(1) DEFAULT 0,
  phone_verified TINYINT(1) DEFAULT 0,
  vip_level VARCHAR(20) DEFAULT 'bronze',
  profile_image_url VARCHAR(255),
  two_factor_enabled TINYINT(1) DEFAULT 0,
  two_factor_secret VARCHAR(255),
  last_login DATETIME,
  login_attempts INT DEFAULT 0,
  locked_until DATETIME,
  session_ip VARCHAR(50),
  session_device VARCHAR(255),
  created_at DATETIME DEFAULT NOW(),
  updated_at DATETIME DEFAULT NOW() ON UPDATE NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_vip_level ON users(vip_level);
CREATE INDEX idx_users_email_password ON users(email, password);

-- Admins Table
CREATE TABLE admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNIQUE NOT NULL,
  role ENUM('admin', 'super_admin') DEFAULT 'admin',
  permissions JSON,
  created_at DATETIME DEFAULT NOW(),
  updated_at DATETIME DEFAULT NOW() ON UPDATE NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_admins_role ON admins(role);

-- Wallets Table
CREATE TABLE wallets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNIQUE NOT NULL,
  balance DECIMAL(15, 2) DEFAULT 0,
  bonus_balance DECIMAL(15, 2) DEFAULT 0,
  total_winnings DECIMAL(15, 2) DEFAULT 0,
  total_losses DECIMAL(15, 2) DEFAULT 0,
  currency VARCHAR(10) DEFAULT 'PHP',
  last_transaction_at DATETIME,
  created_at DATETIME DEFAULT NOW(),
  updated_at DATETIME DEFAULT NOW() ON UPDATE NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_wallets_balance ON wallets(balance);

-- Transactions Table
CREATE TABLE transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type ENUM('deposit', 'withdrawal', 'bet', 'win', 'refund', 'bonus', 'transfer') NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  status ENUM('pending', 'approved', 'rejected', 'completed') DEFAULT 'pending',
  description VARCHAR(255),
  reference_id VARCHAR(100),
  payment_method VARCHAR(50),
  bank_name VARCHAR(100),
  account_number VARCHAR(50),
  notes TEXT,
  approved_by INT,
  approved_at DATETIME,
  created_at DATETIME DEFAULT NOW(),
  updated_at DATETIME DEFAULT NOW() ON UPDATE NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (approved_by) REFERENCES admins(id)
);

CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_created_at ON transactions(created_at);
CREATE INDEX idx_transactions_type_status ON transactions(type, status);

-- Games Table
CREATE TABLE games (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  type ENUM('color_prediction', 'number_draw', 'card_game', 'wheel_spin') NOT NULL,
  description TEXT,
  min_bet DECIMAL(10, 2),
  max_bet DECIMAL(15, 2),
  house_edge DECIMAL(5, 2),
  payout_multiplier DECIMAL(5, 2),
  round_duration INT,
  status ENUM('active', 'inactive', 'maintenance') DEFAULT 'active',
  image_url VARCHAR(255),
  created_at DATETIME DEFAULT NOW(),
  updated_at DATETIME DEFAULT NOW() ON UPDATE NOW()
);

CREATE INDEX idx_games_type ON games(type);
CREATE INDEX idx_games_status ON games(status);

-- Game Rounds Table
CREATE TABLE game_rounds (
  id INT AUTO_INCREMENT PRIMARY KEY,
  game_id INT NOT NULL,
  round_number INT NOT NULL,
  result JSON,
  winning_number INT,
  winning_color VARCHAR(50),
  winning_option VARCHAR(100),
  status ENUM('pending', 'completed', 'cancelled') DEFAULT 'pending',
  started_at DATETIME,
  ended_at DATETIME,
  total_players INT DEFAULT 0,
  total_bets DECIMAL(15, 2) DEFAULT 0,
  total_payouts DECIMAL(15, 2) DEFAULT 0,
  created_at DATETIME DEFAULT NOW(),
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
);

CREATE INDEX idx_game_rounds_game_id ON game_rounds(game_id);
CREATE INDEX idx_game_rounds_status ON game_rounds(status);
CREATE INDEX idx_game_rounds_ended_at ON game_rounds(ended_at);
CREATE INDEX idx_round_game_status ON game_rounds(game_id, status);

-- Bets Table
CREATE TABLE bets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  game_id INT NOT NULL,
  round_id INT NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  prediction VARCHAR(255) NOT NULL,
  result ENUM('won', 'lost', 'pending', 'cancelled') DEFAULT 'pending',
  winnings DECIMAL(15, 2) DEFAULT 0,
  multiplier DECIMAL(5, 2) DEFAULT 1,
  created_at DATETIME DEFAULT NOW(),
  updated_at DATETIME DEFAULT NOW() ON UPDATE NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
  FOREIGN KEY (round_id) REFERENCES game_rounds(id) ON DELETE CASCADE
);

CREATE INDEX idx_bets_user_id ON bets(user_id);
CREATE INDEX idx_bets_game_id ON bets(game_id);
CREATE INDEX idx_bets_round_id ON bets(round_id);
CREATE INDEX idx_bets_result ON bets(result);
CREATE INDEX idx_bets_created_at ON bets(created_at);
CREATE INDEX idx_bets_user_game ON bets(user_id, game_id);

-- Referrals Table
CREATE TABLE referrals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  referrer_id INT NOT NULL,
  referred_id INT NOT NULL,
  commission_rate DECIMAL(5, 2) DEFAULT 10,
  total_commission DECIMAL(15, 2) DEFAULT 0,
  status ENUM('pending', 'active', 'inactive') DEFAULT 'pending',
  created_at DATETIME DEFAULT NOW(),
  FOREIGN KEY (referrer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (referred_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uq_referral (referrer_id, referred_id)
);

CREATE INDEX idx_referrals_referrer_id ON referrals(referrer_id);
CREATE INDEX idx_referrals_referred_id ON referrals(referred_id);

-- Rewards Table
CREATE TABLE rewards (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type ENUM('daily_login', 'referral', 'vip_bonus', 'achievement', 'promotion') NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  status ENUM('pending', 'claimed', 'expired') DEFAULT 'pending',
  expires_at DATETIME,
  claimed_at DATETIME,
  description VARCHAR(255),
  created_at DATETIME DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_rewards_user_id ON rewards(user_id);
CREATE INDEX idx_rewards_type ON rewards(type);
CREATE INDEX idx_rewards_status ON rewards(status);

-- Notifications Table
CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(100),
  message TEXT NOT NULL,
  data JSON,
  is_read TINYINT(1) DEFAULT 0,
  read_at DATETIME,
  created_at DATETIME DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

-- VIP Levels Table
CREATE TABLE vip_levels (
  id INT AUTO_INCREMENT PRIMARY KEY,
  level_name VARCHAR(50) UNIQUE NOT NULL,
  min_lifetime_wagers DECIMAL(15, 2),
  bonus_percentage DECIMAL(5, 2),
  cashback_percentage DECIMAL(5, 2),
  daily_withdraw_limit DECIMAL(15, 2),
  perks JSON,
  created_at DATETIME DEFAULT NOW(),
  updated_at DATETIME DEFAULT NOW() ON UPDATE NOW()
);

-- Audit Logs Table
CREATE TABLE audit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  admin_id INT,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50),
  entity_id INT,
  old_value JSON,
  new_value JSON,
  ip_address VARCHAR(50),
  user_agent VARCHAR(255),
  created_at DATETIME DEFAULT NOW(),
  FOREIGN KEY (admin_id) REFERENCES admins(id)
);

CREATE INDEX idx_audit_logs_admin_id ON audit_logs(admin_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- Withdrawal Requests Table
CREATE TABLE withdrawal_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  status ENUM('pending', 'approved', 'rejected', 'processing', 'completed') DEFAULT 'pending',
  bank_name VARCHAR(100),
  account_number VARCHAR(50),
  account_holder_name VARCHAR(100),
  notes TEXT,
  admin_notes TEXT,
  rejected_reason VARCHAR(255),
  approved_by INT,
  rejected_by INT,
  approved_at DATETIME,
  rejected_at DATETIME,
  processing_at DATETIME,
  completed_at DATETIME,
  created_at DATETIME DEFAULT NOW(),
  updated_at DATETIME DEFAULT NOW() ON UPDATE NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (approved_by) REFERENCES admins(id),
  FOREIGN KEY (rejected_by) REFERENCES admins(id)
);

CREATE INDEX idx_withdrawal_user_id ON withdrawal_requests(user_id);
CREATE INDEX idx_withdrawal_status ON withdrawal_requests(status);
CREATE INDEX idx_withdrawal_created_at ON withdrawal_requests(created_at);

-- Deposit Requests Table
CREATE TABLE deposit_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  status ENUM('pending', 'approved', 'rejected', 'completed') DEFAULT 'pending',
  payment_method VARCHAR(50),
  reference_number VARCHAR(100) UNIQUE,
  notes TEXT,
  admin_notes TEXT,
  approved_by INT,
  rejected_by INT,
  approved_at DATETIME,
  rejected_at DATETIME,
  completed_at DATETIME,
  created_at DATETIME DEFAULT NOW(),
  updated_at DATETIME DEFAULT NOW() ON UPDATE NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (approved_by) REFERENCES admins(id),
  FOREIGN KEY (rejected_by) REFERENCES admins(id)
);

CREATE INDEX idx_deposit_user_id ON deposit_requests(user_id);
CREATE INDEX idx_deposit_status ON deposit_requests(status);
CREATE INDEX idx_deposit_created_at ON deposit_requests(created_at);

-- Sessions Table
CREATE TABLE sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  token VARCHAR(255) UNIQUE,
  refresh_token VARCHAR(255) UNIQUE,
  ip_address VARCHAR(50),
  device_info VARCHAR(255),
  expires_at DATETIME,
  created_at DATETIME DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_token ON sessions(token);

-- Fraud Logs Table
CREATE TABLE fraud_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  fraud_type VARCHAR(100) NOT NULL,
  description TEXT,
  risk_score INT,
  ip_address VARCHAR(50),
  device_fingerprint VARCHAR(255),
  action_taken VARCHAR(50),
  status ENUM('pending_review', 'reviewed', 'resolved') DEFAULT 'pending_review',
  reviewed_by INT,
  reviewed_at DATETIME,
  created_at DATETIME DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewed_by) REFERENCES admins(id)
);

CREATE INDEX idx_fraud_logs_user_id ON fraud_logs(user_id);
CREATE INDEX idx_fraud_logs_risk_score ON fraud_logs(risk_score);
CREATE INDEX idx_fraud_logs_created_at ON fraud_logs(created_at);

-- System Settings Table
CREATE TABLE system_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(100) UNIQUE NOT NULL,
  setting_value JSON NOT NULL,
  description TEXT,
  updated_by INT,
  created_at DATETIME DEFAULT NOW(),
  updated_at DATETIME DEFAULT NOW() ON UPDATE NOW(),
  FOREIGN KEY (updated_by) REFERENCES admins(id)
);

CREATE INDEX idx_system_settings_key ON system_settings(setting_key);

-- Insert Default VIP Levels
INSERT IGNORE INTO vip_levels (level_name, min_lifetime_wagers, bonus_percentage, cashback_percentage, daily_withdraw_limit, perks)
VALUES
  ('bronze',   0,       2,  0.5, 50000,   '{"perk1": "Standard Support"}'),
  ('silver',   10000,   3,  1.0, 100000,  '{"perk1": "Priority Support", "perk2": "Weekly Bonus"}'),
  ('gold',     50000,   5,  1.5, 500000,  '{"perk1": "VIP Support", "perk2": "Daily Bonus", "perk3": "Exclusive Games"}'),
  ('platinum', 200000,  10, 2.0, 1000000, '{"perk1": "Dedicated Manager", "perk2": "Monthly Bonus", "perk3": "Exclusive Events"}'),
  ('diamond',  1000000, 15, 3.0, 5000000, '{"perk1": "Personal Manager", "perk2": "Luxury Rewards", "perk3": "VIP Events"}');

-- Insert Default Games
INSERT IGNORE INTO games (name, type, description, min_bet, max_bet, house_edge, payout_multiplier, round_duration, status)
VALUES
  ('Color Prediction', 'color_prediction', 'Predict the winning color',          10, 10000, 2.5, 1.95, 120, 'active'),
  ('Number Draw',      'number_draw',      'Predict the winning number (0-99)',   10, 10000, 5.0, 9.50,  60, 'active'),
  ('Card Match',       'card_game',        'Match the card value',                20,  5000, 2.7, 1.90,  90, 'active'),
  ('Wheel Spin',       'wheel_spin',       'Spin the wheel and win',               5,  5000, 3.0, 2.50,  30, 'active');
