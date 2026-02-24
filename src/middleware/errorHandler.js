/**
 * Error Handling Middleware
 * Centralized error handling for the application
 */

/**
 * 404 Handler
 */
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Resource not found',
    path: req.originalUrl,
  });
};

/**
 * Global Error Handler
 */
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Default error response
  let statusCode = 500;
  let message = 'Internal Server Error';

  // Handle specific error types
  if (err.message.includes('Invalid username or password')) {
    statusCode = 401;
    message = 'Invalid credentials';
  } else if (err.message.includes('Account is temporarily locked')) {
    statusCode = 429;
    message = err.message;
  } else if (err.message.includes('already exists')) {
    statusCode = 409;
    message = err.message;
  }

  res.status(statusCode).json({
    success: false,
    message: message,
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
