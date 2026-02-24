const bcryptjs = require('bcryptjs');

/**
 * Password Hashing & Verification Utilities
 * Uses bcryptjs for secure password hashing with salt
 */

/**
 * Hash a password with bcrypt
 * @param {string} password - Plain text password
 * @param {number} rounds - Number of bcrypt rounds (default: 10)
 * @returns {Promise<string>} - Hashed password
 */
const hashPassword = async (password, rounds = 10) => {
  try {
    const salt = await bcryptjs.genSalt(rounds);
    const hashedPassword = await bcryptjs.hash(password, salt);
    return hashedPassword;
  } catch (error) {
    throw new Error('Error hashing password: ' + error.message);
  }
};

/**
 * Verify a password against its hash
 * @param {string} password - Plain text password to verify
 * @param {string} hash - Hashed password from database
 * @returns {Promise<boolean>} - True if password matches hash
 */
const verifyPassword = async (password, hash) => {
  try {
    return await bcryptjs.compare(password, hash);
  } catch (error) {
    throw new Error('Error verifying password: ' + error.message);
  }
};

module.exports = {
  hashPassword,
  verifyPassword,
};
