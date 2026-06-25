'use strict';

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const AppError = require('../utils/AppError');
const logger = require('../../config/logger');

// ── helpers ──────────────────────────────────────────────────────────────────

/** Return admin credentials from .env (with safe defaults for dev/demo). */
const getAdmin = () => ({
  email:    (process.env.ADMIN_EMAIL    || 'admin@softlend.com').toLowerCase().trim(),
  password:  process.env.ADMIN_PASSWORD || 'Admin@123',
});

/**
 * Compare a plain-text attempt against a stored value that can be:
 *   • a bcrypt hash  ($2a$… / $2b$…)  → use bcrypt.compare
 *   • a plain-text string             → direct equality (dev/demo mode)
 */
const comparePassword = async (attempt, stored) => {
  if (/^\$2[ab]\$/.test(stored)) {
    logger.info('[Auth] Stored password is bcrypt hash — using bcrypt.compare');
    return bcrypt.compare(attempt, stored);
  }
  logger.info('[Auth] Stored password is plain-text — using direct comparison');
  return attempt === stored;
};

/**
 * Sign a JWT.  Throws a 500 AppError if JWT_SECRET is missing.
 */
const generateToken = (payload) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    logger.error('[Auth] JWT_SECRET is not set in .env');
    throw new AppError('Server configuration error: JWT_SECRET missing', 500);
  }
  const expiresIn = process.env.JWT_EXPIRES_IN || '24h';
  const token = jwt.sign(payload, secret, { expiresIn });
  logger.info('[Auth] JWT generated', { email: payload.email, expiresIn });
  return token;
};

/** Verify DB connectivity (informational — admin creds come from .env). */
const verifyDatabaseConnection = async () => {
  try {
    const { sequelize } = require('../models');
    await sequelize.authenticate();
    logger.info('[Auth] Database connection verified ✓');
    return true;
  } catch (err) {
    logger.warn('[Auth] Database connection failed (non-fatal for auth)', {
      error: err.message,
    });
    return false;
  }
};

// ── main ─────────────────────────────────────────────────────────────────────

const login = async ({ email, password }) => {
  // ── Step 1: log request ───────────────────────────────────────────────────
  logger.info('[Auth] Login request received', { email });

  // ── Step 2: verify DB ─────────────────────────────────────────────────────
  await verifyDatabaseConnection();

  // ── Step 3: load admin credentials ───────────────────────────────────────
  const admin = getAdmin();
  logger.info('[Auth] Admin credentials loaded', { adminEmail: admin.email });

  // ── Step 4: email check ───────────────────────────────────────────────────
  const attemptEmail = (email || '').toLowerCase().trim();
  if (attemptEmail !== admin.email) {
    logger.warn('[Auth] Email not found', { attemptEmail });
    throw new AppError('Invalid email or password', 401);
  }
  logger.info('[Auth] Email matched ✓');

  // ── Step 5: password check ────────────────────────────────────────────────
  logger.info('[Auth] Comparing password…');
  const isValid = await comparePassword(password, admin.password);
  if (!isValid) {
    logger.warn('[Auth] Password mismatch', { email: attemptEmail });
    throw new AppError('Invalid email or password', 401);
  }
  logger.info('[Auth] Password verified ✓');

  // ── Step 6: generate JWT ──────────────────────────────────────────────────
  const token = generateToken({ email: admin.email, role: 'admin' });

  // ── Step 7: return ────────────────────────────────────────────────────────
  const response = { token, expiresIn: process.env.JWT_EXPIRES_IN || '24h' };
  logger.info('[Auth] Login successful — token issued ✓', { email: admin.email });
  return response;
};

module.exports = { login, generateToken, comparePassword, verifyDatabaseConnection };
