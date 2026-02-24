require('dotenv').config();

const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const path = require('path');
const database = require('./models/database');
const authRoutes = require('./routes/authRoutes');
const indexRoutes = require('./routes/index');
const {
  securityHeaders,
  corsMiddleware,
} = require('./middleware/security');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

/**
 * Initialize Database
 */
database.init().catch((error) => {
  console.error('Failed to initialize database:', error);
  process.exit(1);
});

/**
 * Security Middleware
 */
app.use(helmet()); // Set security headers
app.use(securityHeaders); // Custom security headers
app.use(corsMiddleware); // CORS configuration

/**
 * Body Parser Middleware
 */
app.use(express.json({ limit: '10kb' })); // Limit payload size
app.use(express.urlencoded({ limit: '10kb', extended: true }));

/**
 * Session Middleware
 * Configure secure session handling
 */
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'your_secret_key',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production', // HTTPS only in production
      httpOnly: true, // Prevent XSS attacks
      sameSite: 'Strict', // CSRF protection
      maxAge: 30 * 60 * 1000, // 30 minutes
    },
  })
);

/**
 * Serve Static Files
 */
app.use(express.static(path.join(__dirname, '../public')));

/**
 * Routes
 */
app.use('/api/auth', authRoutes);
app.use('/api', indexRoutes);

/**
 * Home Route
 */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

/**
 * Error Handling
 */
app.use(notFoundHandler);
app.use(errorHandler);

/**
 * Start Server
 */
app.listen(PORT, () => {
  console.log(`\n========================================`);
  console.log(`Secure Web Application`);
  console.log(`========================================`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Server running on: http://localhost:${PORT}`);
  console.log(`========================================\n`);
});

/**
 * Graceful Shutdown
 */
process.on('SIGINT', async () => {
  console.log('\nShutting down gracefully...');
  await database.close();
  process.exit(0);
});

module.exports = app;
