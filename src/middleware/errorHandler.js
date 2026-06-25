const logger = require('../../config/logger');
const AppError = require('../utils/AppError');

const errorHandler = (err, req, res, next) => {
  let error = err;

  if (!(error instanceof AppError)) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      const field = error.errors?.[0]?.path || 'field';
      error = new AppError(`${field} already exists`, 409);
    } else if (error.name === 'SequelizeValidationError') {
      const messages = error.errors.map((e) => e.message);
      error = new AppError('Validation failed', 400, messages);
    } else if (error.name === 'SequelizeForeignKeyConstraintError') {
      error = new AppError('Referenced resource not found', 404);
    } else {
      error = new AppError(error.message || 'Internal server error', 500);
    }
  }

  if (error.statusCode >= 500) {
    logger.error('Unhandled error', {
      message: error.message,
      stack: err.stack,
      url: req.originalUrl,
      method: req.method,
    });
  } else {
    logger.warn('Operational error', {
      message: error.message,
      statusCode: error.statusCode,
      url: req.originalUrl,
    });
  }

  res.status(error.statusCode).json({
    success: false,
    message: error.message,
    ...(error.errors && { errors: error.errors }),
    // Only expose stack for 5xx errors in development (never for 4xx auth/validation errors)
    ...(process.env.NODE_ENV === 'development' && error.statusCode >= 500 && { stack: err.stack }),
  });
};

const notFoundHandler = (req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
};

module.exports = { errorHandler, notFoundHandler };
