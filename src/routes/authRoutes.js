const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const {
  sanitizeBody,
  validateRegistration,
  validateLogin,
} = require('../middleware/validation');
const { authenticateSession } = require('../middleware/auth');

/**
 * Public Routes
 */

/**
 * Register new user
 * POST /api/auth/register
 * @param {string} username - Username (3-20 alphanumeric + underscores)
 * @param {string} email - Email address
 * @param {string} password - Password (8+ chars, upper, lower, numbers, special)
 * @param {string} first_name - First name
 * @param {string} last_name - Last name
 */
router.post(
  '/register',
  sanitizeBody,
  validateRegistration,
  authController.register
);

/**
 * Login user
 * POST /api/auth/login
 * @param {string} username - Username
 * @param {string} password - Password
 */
router.post(
  '/login',
  sanitizeBody,
  validateLogin,
  authController.login
);

/**
 * Protected Routes
 */

/**
 * Get user profile
 * GET /api/auth/profile
 * @requires authentication
 */
router.get('/profile', authenticateSession, authController.getProfile);

/**
 * Logout user
 * POST /api/auth/logout
 * @requires authentication
 */
router.post('/logout', authenticateSession, authController.logout);

module.exports = router;
