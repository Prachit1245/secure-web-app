/**
 * Authentication Middleware
 * Verifies user session and protects routes
 */

const authenticateSession = (req, res, next) => {
  if (req.session && req.session.userId) {
    // Session is valid
    next();
  } else {
    // No valid session
    res.status(401).json({
      success: false,
      message: 'Not authenticated. Please log in.',
    });
  }
};

/**
 * Optional authentication middleware
 * Attaches user info if logged in, but doesn't require authentication
 */
const optionalAuth = (req, res, next) => {
  if (req.session && req.session.userId) {
    // Continue with authentication
    next();
  } else {
    // Continue without authentication
    next();
  }
};

module.exports = {
  authenticateSession,
  optionalAuth,
};
