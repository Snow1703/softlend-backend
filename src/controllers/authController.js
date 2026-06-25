'use strict';

const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');
const logger = require('../../config/logger');

/**
 * POST /api/v1/auth/login
 *
 * Body:    { email: string, password: string }
 * Success: 200  { success: true,  data: { token, expiresIn } }
 * Failure: 401  { success: false, message: "Invalid email or password" }
 */
const login = asyncHandler(async (req, res) => {
  logger.info('[AuthController] POST /api/v1/auth/login received', {
    ip:    req.ip,
    email: req.body?.email,
  });

  const result = await authService.login(req.body);

  logger.info('[AuthController] Sending 200 OK response');

  return res.status(200).json({
    success: true,
    data: result,
  });
});

module.exports = { login };
