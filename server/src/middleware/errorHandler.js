const AppError = require('../utils/AppError');

function notFoundHandler(_req, _res, next) {
  next(new AppError('Route not found', 404));
}

function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    const payload = { message: err.message };
    if (err.details) {
      payload.details = err.details;
    }
    return res.status(err.statusCode).json({ error: payload });
  }

  if (err && err.name === 'ValidationError') {
    const details = {};
    for (const [field, item] of Object.entries(err.errors || {})) {
      details[field] = item.message;
    }
    return res.status(400).json({
      error: {
        message: 'Validation failed',
        details,
      },
    });
  }

  if (err && err.name === 'CastError') {
    return res.status(400).json({
      error: {
        message: 'Invalid identifier format',
      },
    });
  }

  if (err && err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0];
    const message = field === 'email' ? 'Email is already registered' : 'Duplicate value';
    return res.status(409).json({
      error: {
        message,
      },
    });
  }

  if (err && (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError')) {
    return res.status(401).json({
      error: {
        message: 'Invalid or expired token',
      },
    });
  }

  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: {
        message: 'Invalid JSON request body',
      },
    });
  }

  return res.status(500).json({
    error: {
      message: 'Internal server error',
    },
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
