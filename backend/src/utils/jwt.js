import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const DEV_ACCESS = 'dev-only-change-JWT_SECRET-in-.env';
const DEV_REFRESH = 'dev-only-change-JWT_REFRESH_SECRET-in-.env';

const accessSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET is required in production');
  }
  console.warn('[jwt] JWT_SECRET missing; using insecure dev default. Set JWT_SECRET in backend/.env');
  return DEV_ACCESS;
};

const refreshSecret = () => {
  if (process.env.JWT_REFRESH_SECRET) return process.env.JWT_REFRESH_SECRET;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_REFRESH_SECRET is required in production');
  }
  console.warn('[jwt] JWT_REFRESH_SECRET missing; using insecure dev default. Set JWT_REFRESH_SECRET in backend/.env');
  return DEV_REFRESH;
};

export const generateAccessToken = (userId, userRole = 'user') => {
  return jwt.sign({ userId, userRole }, accessSecret(), {
    expiresIn: process.env.JWT_EXPIRATION || '1h',
  });
};

export const generateRefreshToken = (userId) => {
  return jwt.sign({ userId }, refreshSecret(), {
    expiresIn: process.env.JWT_REFRESH_EXPIRATION || '7d',
  });
};

export const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, accessSecret());
  } catch (error) {
    return null;
  }
};

export const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, refreshSecret());
  } catch (error) {
    return null;
  }
};

export const generateTokenPair = (userId, userRole = 'user') => {
  return {
    accessToken: generateAccessToken(userId, userRole),
    refreshToken: generateRefreshToken(userId),
  };
};
