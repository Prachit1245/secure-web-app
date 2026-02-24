const database = require('../models/database');
const {
  validateEmail,
  validatePassword,
  validateUsername,
} = require('../utils/validation');

/**
 * User Authentication Controller
 * Handles user registration and login
 */

/**
 * Register a new user
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { username, email, password, first_name, last_name } = req.body;

    // Validate email format
    if (!validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format',
      });
    }

    // Validate username format
    if (!validateUsername(username)) {
      return res.status(400).json({
        success: false,
        message:
          'Invalid username. Must be 3-20 characters, alphanumeric and underscores only',
      });
    }

    // Validate password strength
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Password does not meet security requirements',
        errors: passwordValidation.errors,
      });
    }

    // Check if username already exists
    const usernameExists = await database.usernameExists(username);
    if (usernameExists) {
      return res.status(409).json({
        success: false,
        message: 'Username already exists',
      });
    }

    // Check if email already exists
    const emailExists = await database.emailExists(email);
    if (emailExists) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered',
      });
    }

    // Create new user
    const userId = await database.createUser({
      username,
      email,
      password,
      first_name,
      last_name,
    });

    // Log audit event
    await database.logAudit({
      user_id: userId,
      action: 'USER_REGISTERED',
      ip_address: req.ip,
      details: `User ${username} registered successfully`,
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      userId: userId,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // Authenticate user
    const user = await database.authenticateUser(username, password);

    // Create session
    req.session.userId = user.id;
    req.session.username = user.username;

    // Log audit event
    await database.logAudit({
      user_id: user.id,
      action: 'USER_LOGIN',
      ip_address: req.ip,
      details: `User ${username} logged in successfully`,
    });

    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
      },
    });
  } catch (error) {
    // Log failed login attempt
    await database.logAudit({
      action: 'LOGIN_FAILED',
      ip_address: req.ip,
      details: `Failed login attempt for user: ${req.body.username}`,
    });

    if (
      error.message.includes('Invalid username or password') ||
      error.message.includes('Account is temporarily locked')
    ) {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

/**
 * Logout user
 * POST /api/auth/logout
 */
const logout = async (req, res, next) => {
  try {
    const userId = req.session.userId;
    const username = req.session.username;

    // Destroy session
    req.session.destroy((err) => {
      if (err) {
        return next(err);
      }

      // Log audit event
      database.logAudit({
        user_id: userId,
        action: 'USER_LOGOUT',
        ip_address: req.ip,
        details: `User ${username} logged out`,
      });

      res.json({
        success: true,
        message: 'Logged out successfully',
      });
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 * GET /api/auth/profile
 */
const getProfile = async (req, res, next) => {
  try {
    const userId = req.session.userId;

    const user = await database.getUserById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      user: user,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  logout,
  getProfile,
};
