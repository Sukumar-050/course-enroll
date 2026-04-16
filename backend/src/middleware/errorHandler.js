import logger from '../config/logger.js';

export default function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;

  logger.error(err.message, {
    statusCode,
    stack: err.stack,
    details: err.details || null
  });

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid resource identifier'
    });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Database validation failed',
      errors: err.errors
    });
  }

  return res.status(statusCode).json({
    success: false,
    message: err.message || 'Something went wrong',
    details: err.details || undefined
  });
}

