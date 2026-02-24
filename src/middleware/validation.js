const { sanitizeInput, validateLength } = require('../utils/validation');

/**
 * Input Validation & Sanitization Middleware
 * Protects against XSS, SQL Injection, and other input-based attacks
 */

/**
 * Sanitize all string inputs in request body
 */
const sanitizeBody = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    Object.keys(req.body).forEach((key) => {
      if (typeof req.body[key] === 'string') {
        req.body[key] = sanitizeInput(req.body[key]);
      }
    });
  }
  next();
};

/**
 * Validate registration input
 */
const validateRegistration = (req, res, next) => {
  const { username, email, password, first_name, last_name } = req.body;
  const errors = [];

  // Check required fields
  if (!username) errors.push('Username is required');
  if (!email) errors.push('Email is required');
  if (!password) errors.push('Password is required');
  if (!first_name) errors.push('First name is required');
  if (!last_name) errors.push('Last name is required');

  // Validate field lengths
  if (username && !validateLength(username, 3, 20)) {
    errors.push('Username must be between 3 and 20 characters');
  }
  if (email && !validateLength(email, 5, 255)) {
    errors.push('Email is invalid format');
  }
  if (first_name && !validateLength(first_name, 1, 50)) {
    errors.push('First name must be between 1 and 50 characters');
  }
  if (last_name && !validateLength(last_name, 1, 50)) {
    errors.push('Last name must be between 1 and 50 characters');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors,
    });
  }

  next();
};

/**
 * Validate login input
 */
const validateLogin = (req, res, next) => {
  const { username, password } = req.body;
  const errors = [];

  if (!username) errors.push('Username is required');
  if (!password) errors.push('Password is required');

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors,
    });
  }

  next();
};

module.exports = {
  sanitizeBody,
  validateRegistration,
  validateLogin,
};
