const validator = require('validator');

/**
 * Input Validation & Sanitization Utilities
 * Provides comprehensive input validation and XSS protection
 */

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} - True if valid email
 */
const validateEmail = (email) => {
  if (!email || typeof email !== 'string') return false;
  return validator.isEmail(email);
};

/**
 * Validate password strength
 * Password policy: Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
 * @param {string} password - Password to validate
 * @returns {object} - { isValid: boolean, errors: string[] }
 */
const validatePassword = (password) => {
  const errors = [];

  if (!password || typeof password !== 'string') {
    return { isValid: false, errors: ['Password is required'] };
  }

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character (!@#$%^&*)');
  }

  return {
    isValid: errors.length === 0,
    errors: errors,
  };
};

/**
 * Validate username
 * Username policy: 3-20 alphanumeric characters and underscores only
 * @param {string} username - Username to validate
 * @returns {boolean} - True if valid username
 */
const validateUsername = (username) => {
  if (!username || typeof username !== 'string') return false;
  return /^[a-zA-Z0-9_]{3,20}$/.test(username);
};

/**
 * Sanitize input to prevent SQL injection and XSS
 * @param {string} input - Input to sanitize
 * @returns {string} - Sanitized input
 */
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return '';
  
  // Remove any HTML/script tags
  let sanitized = input.replace(/[<>]/g, '');
  
  // Escape special characters
  sanitized = validator.escape(sanitized);
  
  return sanitized.trim();
};

/**
 * Validate input length
 * @param {string} input - Input to validate
 * @param {number} minLength - Minimum length
 * @param {number} maxLength - Maximum length
 * @returns {boolean} - True if valid length
 */
const validateLength = (input, minLength = 1, maxLength = 255) => {
  if (typeof input !== 'string') return false;
  return input.length >= minLength && input.length <= maxLength;
};

module.exports = {
  validateEmail,
  validatePassword,
  validateUsername,
  sanitizeInput,
  validateLength,
};
