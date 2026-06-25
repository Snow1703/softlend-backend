'use strict';

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const fs = require('fs');
const createApp = require('./app');
const { sequelize } = require('./models');
const logger = require('../config/logger');

const PORT = parseInt(process.env.PORT, 10) || 3000;

// ── Ensure logs directory exists ──────────────────────────────────────────────
const logsDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

// ── Validate required env vars ────────────────────────────────────────────────
const validateEnv = () => {
  const required = ['JWT_SECRET', 'DB_HOST', 'DB_NAME', 'DB_USER'];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length) {
    logger.warn(`[Server] Missing env vars (using defaults): ${missing.join(', ')}`);
  }

  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'softlend_fallback_secret_change_in_prod';
    logger.warn('[Server] JWT_SECRET not set — using insecure fallback. Set it in .env!');
  }

  logger.info('[Server] Env validated', {
    ADMIN_EMAIL:    process.env.ADMIN_EMAIL    || 'admin@softlend.com (default)',
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD ? '✓ set' : 'Admin@123 (default)',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h (default)',
  });
};

// ── Verify DB and run migrations ──────────────────────────────────────────────
const initDatabase = async () => {
  logger.info('[Server] Connecting to database…');
  await sequelize.authenticate();
  logger.info('[Server] Database connection established ✓');

  // Sync models without force-drop (safe for existing data)
  logger.info('[Server] Syncing database models…');
  await sequelize.sync({ alter: false });
  logger.info('[Server] Database sync complete ✓');
};

// ── Boot ──────────────────────────────────────────────────────────────────────
const startServer = async () => {
  try {
    validateEnv();
    await initDatabase();

    const app = createApp();

    const server = app.listen(PORT, () => {
      logger.info('═══════════════════════════════════════════');
      logger.info(`  SoftLend API  →  http://localhost:${PORT}`);
      logger.info(`  Swagger Docs  →  http://localhost:${PORT}/api/v1/docs`);
      logger.info('  Login creds   →  admin@softlend.com / Admin@123');
      logger.info('═══════════════════════════════════════════');
    });

    // ── Graceful shutdown ─────────────────────────────────────────────────────
    const shutdown = (signal) => {
      logger.info(`[Server] ${signal} received — shutting down gracefully…`);
      server.close(async () => {
        await sequelize.close();
        logger.info('[Server] Closed. Bye!');
        process.exit(0);
      });
      // Force-kill after 10 s if not done
      setTimeout(() => process.exit(1), 10_000).unref();
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT',  () => shutdown('SIGINT'));

  } catch (error) {
    logger.error('[Server] Failed to start', { error: error.message, stack: error.stack });
    process.exit(1);
  }
};

// ── Catch unhandled errors so the process doesn't die silently ────────────────
process.on('unhandledRejection', (reason) => {
  logger.error('[Server] Unhandled Promise Rejection', { reason: String(reason) });
});
process.on('uncaughtException', (err) => {
  logger.error('[Server] Uncaught Exception', { error: err.message, stack: err.stack });
  process.exit(1);
});

startServer();

module.exports = { startServer };
