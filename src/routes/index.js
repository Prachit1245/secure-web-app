const express = require('express');
const router = express.Router();
const { authenticateSession } = require('../middleware/auth');

/**
 * Dashboard/Home route
 */
router.get('/dashboard', authenticateSession, (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to secure dashboard',
    user: req.session.username,
  });
});

/**
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
