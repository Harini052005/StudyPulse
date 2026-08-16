import { AppError } from '../utils/errors.js';

export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Handle Sequelize specific errors
  if (err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 409;
    message = err.errors ? err.errors.map((e) => e.message).join(', ') : 'Duplicate record entry';
  } else if (err.name === 'SequelizeValidationError') {
    statusCode = 400;
    message = err.errors ? err.errors.map((e) => e.message).join(', ') : 'Validation error';
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired token';
  }

  if (process.env.NODE_ENV === 'development' && statusCode === 500) {
    console.error('🔥 [Unhandled Error]:', err);
  }

  return res.status(statusCode).json({
    success: false,
    message
  });
};
