# 🔒 Secure Web Application - Threat Hardening & Security Design

A comprehensive, production-ready secure web application demonstrating industry-standard security practices for authentication, authorization, input validation, session management, and access control.

---

## 📋 Table of Contents

1. [Core Security Features](#core-security-features)
2. [Project Architecture](#project-architecture)
3. [Security Implementation Details](#security-implementation-details)
4. [System Design & Flow](#system-design--flow)
5. [Installation & Setup](#installation--setup)
6. [Usage Guide](#usage-guide)
7. [API Documentation](#api-documentation)
8. [Security Best Practices](#security-best-practices)
9. [Threat Hardening Measures](#threat-hardening-measures)

---

## 🔐 Core Security Features

### 1. **Authentication & Authorization Flow**
- Secure user registration with email validation
- Username/password authentication with bcryptjs hashing
- Session-based authentication with express-session
- HttpOnly cookies to prevent XSS attacks
- CSRF protection with SameSite cookies
- Automatic session expiration (30 minutes)
- Account lockout after 5 failed login attempts (30-minute lock)

### 2. **Hashing & Password Policies**
- **Algorithm**: bcryptjs with configurable salt rounds (default: 10)
- **Password Requirements**:
  - Minimum 8 characters
  - At least 1 uppercase letter (A-Z)
  - At least 1 lowercase letter (a-z)
  - At least 1 number (0-9)
  - At least 1 special character (!@#$%^&*)
- Passwords never stored in plain text
- Secure password comparison using constant-time algorithms

### 3. **Input Validation & Sanitization**
- Email format validation (RFC compliant)
- Username validation (3-20 alphanumeric + underscores)
- Password strength validation
- String input sanitization to prevent XSS
- HTML tag removal
- SQL injection prevention through parameterized queries
- Payload size limits (10KB max)

### 4. **Session Handling & Access Control**
- Secure session storage with express-session
- HttpOnly cookies (XSS protection)
- Secure flag for HTTPS (configurable per environment)
- SameSite cookie policy (Strict mode)
- Session token validation on protected routes
- Automatic session destruction on logout
- Last login timestamp tracking
- Session timeout (30 minutes)

### 5. **Additional Security Measures**
- Security headers (Helmet.js)
- Content Security Policy (CSP)
- X-Frame-Options (clickjacking prevention)
- X-Content-Type-Options (MIME sniffing prevention)
- Audit logging of user actions
- Failed login attempt tracking
- Account lockout mechanism
- CORS with whitelist

---

## 🏗️ Project Architecture

```
secure-web-app/
├── src/
│   ├── server.js                 # Main Express server
│   ├── controllers/
│   │   └── authController.js    # Authentication logic
│   ├── models/
│   │   └── database.js          # SQLite database & ORM
│   ├── routes/
│   │   ├── authRoutes.js        # Auth endpoints
│   │   └── index.js             # General routes
│   ├── middleware/
│   │   ├── auth.js              # Authentication middleware
│   │   ├── validation.js        # Input validation middleware
│   │   ├── security.js          # Security headers
│   │   └── errorHandler.js      # Error handling
│   └── utils/
│       ├── password.js          # Password hashing utilities
│       └── validation.js        # Validation utilities
├── public/
│   ├── index.html               # Frontend UI
│   ├── styles.css               # Styling
│   └── script.js                # Client-side logic
├── config/
│   └── database.js              # Database config
├── package.json                 # Dependencies
├── .env                         # Environment variables
└── README.md                    # This file
```

---

## 🛡️ Security Implementation Details

### Authentication Flow

```
1. User Registration
   ├─ Input Validation (email, username, password)
   ├─ Password Strength Check
   ├─ Duplicate Check (username, email)
   ├─ Password Hashing (bcryptjs)
   └─ User Created in Database

2. User Login
   ├─ Username Lookup
   ├─ Account Lock Check (failed attempts)
   ├─ Password Verification (bcryptjs compare)
   ├─ Session Creation (express-session)
   ├─ HttpOnly Cookie Set
   ├─ Last Login Updated
   └─ Audit Log Created

3. Protected Route Access
   ├─ Session Validation Middleware
   ├─ User ID Extraction
   ├─ Permission Check
   └─ Grant/Deny Access

4. Logout
   ├─ Session Destruction
   ├─ Cookie Removal
   └─ Audit Log Created
```

### Password Hashing Process

```
User Password: "MyPassword123!"
     ↓
bcryptjs.genSalt(10)  ← Generate salt with 10 rounds
     ↓
Stored Hash: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36DRZlG2
     ↓
On Login:
  Input Password → bcryptjs.compare(input, storedHash)
     ↓
  Constant-time comparison (prevents timing attacks)
     ↓
  true/false result
```

### Input Sanitization

```javascript
// Example: Sanitizing HTML Input
Input: "<script>alert('XSS')</script>"
   ↓
Bad Characters Removed: alert('XSS')
   ↓
Special Chars Escaped: alert(&#x27;XSS&#x27;)
   ↓
Trimmed: "alert(&#x27;XSS&#x27;)"
```

---

## 📊 System Design & Flow

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        USER BROWSER                          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │          Frontend (HTML/CSS/JS)                       │   │
│  │  • Login/Register Forms                              │   │
│  │  • Input Validation (Client-side)                    │   │
│  │  • Session Management                                │   │
│  └──────────────────────────────────────────────────────┘   │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTPS
                       ↓
┌─────────────────────────────────────────────────────────────┐
│              EXPRESS.JS SERVER (Port 3000)                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Security Middleware Chain:                            │   │
│  │  1. Helmet.js (Security Headers)                     │   │
│  │  2. CORS Protection                                  │   │
│  │  3. Body Parser (10KB limit)                         │   │
│  │  4. Session Storage (Memory/Store)                   │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Routes & Controllers:                                 │   │
│  │  • POST /api/auth/register → Validation → Hash → DB  │   │
│  │  • POST /api/auth/login → Verify → Session → Auth    │   │
│  │  • GET /api/auth/profile → Auth Check → Return User  │   │
│  │  • POST /api/auth/logout → Destroy Session           │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Database Layer:                                       │   │
│  │  • Parameterized Queries (SQL Injection Prevention)   │   │
│  │  • Prepared Statements                                │   │
│  │  • Input Validation Before DB Operation               │   │
│  └──────────────────────────────────────────────────────┘   │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ↓
┌─────────────────────────────────────────────────────────────┐
│           SQLite Database (./data/users.db)                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Tables:                                               │   │
│  │  • users (id, username, email, password_hash...)     │   │
│  │  • sessions (session_token, user_id, expires_at...)  │   │
│  │  • audit_logs (user_id, action, ip_address...)       │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Request/Response Flow with Security Checks

```
User Registration Request:
┌─ Client sends registration data (HTTPS)
│
└─→ Server Receives Request
    ├─ Helmet Security Headers Applied
    ├─ Body Parsed & Size Limited (10KB max)
    ├─ Payload Sanitization (XSS prevention)
    │
    └─→ Route: POST /api/auth/register
        ├─ Input Validation Middleware
        │  ├─ Email Format Check
        │  ├─ Username Format Check
        │  ├─ Password Strength Check
        │  └─ Required Fields Verification
        │
        └─→ Controller: register()
            ├─ Check Username Exists (SQL Injection Prevention)
            ├─ Check Email Exists (Parameterized Query)
            ├─ Hash Password (bcryptjs - 10 rounds)
            ├─ Insert User (Prepared Statement)
            │
            └─→ Log Audit Event
                ├─ User ID
                ├─ Action: USER_REGISTERED
                ├─ IP Address
                └─ Timestamp
            
            └─→ Return Success (201) or Error
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js 16+ (Download from https://nodejs.org/)
- npm (included with Node.js)
- Windows/MacOS/Linux

### Step 1: Clone/Extract the Project

```bash
cd "c:\Users\ADMIN\INTERN 1"
cd secure-web-app
```

### Step 2: Install Dependencies

```bash
npm install
```

This installs all required packages:
- **express**: Web framework
- **express-session**: Session management
- **bcryptjs**: Password hashing
- **sqlite3**: Database
- **helmet**: Security headers
- **validator**: Input validation
- **express-rate-limit**: Rate limiting
- **cors**: CORS handling

### Step 3: Create Data Directory

```bash
mkdir data
```

### Step 4: Update Environment Variables

Edit `.env` file:
```
NODE_ENV=development
PORT=3000
SESSION_SECRET=your_super_secret_session_key_change_this_in_production
DATABASE_PATH=./data/users.db
BCRYPT_ROUNDS=10
```

**⚠️ IMPORTANT**: Change `SESSION_SECRET` to a strong random string in production!

### Step 5: Start the Application

```bash
npm start
```

You should see:
```
========================================
Secure Web Application
========================================
Environment: development
Server running on: http://localhost:3000
========================================
```

### Step 6: Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

---

## 📖 Usage Guide

### User Registration

1. Click "Register" button on home page
2. Fill in the registration form:
   - **First Name**: Your first name
   - **Last Name**: Your last name
   - **Username**: 3-20 alphanumeric characters (+ underscores)
   - **Email**: Valid email address
   - **Password**: Must meet all requirements (shown in help text)
3. Click "Create Account"
4. Navigate to login page

**Password Requirements:**
- ✓ At least 8 characters
- ✓ One uppercase letter (A-Z)
- ✓ One lowercase letter (a-z)
- ✓ One number (0-9)
- ✓ One special character (!@#$%^&*)

**Example Valid Password:** `SecurePass123!`

### User Login

1. Click "Login" button on home page
2. Enter your username and password
3. Click "Login" button
4. If credentials are correct, redirected to dashboard

**Security Features:**
- Failed login attempts tracked
- Account locked after 5 failed attempts (30 minutes)
- Session automatically expires after 30 minutes
- Last login time displayed

### Dashboard

After logging in, you can:
- View your user information
- See security features in place
- Check last login timestamp
- View account details
- Logout when done

### Logout

1. Click "Logout" button (top right)
2. Confirm logout
3. Session destroyed, cookies cleared
4. Redirected to home page

---

## 📡 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### 1. Register User
```http
POST /auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "first_name": "John",
  "last_name": "Doe"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "userId": 1
}
```

**Error Response (400/409):**
```json
{
  "success": false,
  "message": "Username already exists",
  "errors": ["Username already exists"]
}
```

#### 2. Login User
```http
POST /auth/login
Content-Type: application/json
Cookie: connect.sid=...

{
  "username": "john_doe",
  "password": "SecurePass123!"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe"
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Invalid username or password"
}
```

#### 3. Get User Profile
```http
GET /auth/profile
Cookie: connect.sid=...
```

**Success Response (200):**
```json
{
  "success": true,
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "created_at": "2026-02-24T10:30:00.000Z",
    "last_login": "2026-02-24T14:45:00.000Z"
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Not authenticated. Please log in."
}
```

#### 4. Logout User
```http
POST /auth/logout
Cookie: connect.sid=...
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## 🔒 Security Best Practices Implemented

### 1. **Authentication Security**
- ✅ Strong password requirements enforced
- ✅ Passwords hashed with bcryptjs (10 rounds)
- ✅ Session-based authentication
- ✅ HttpOnly cookies (prevent XSS token theft)
- ✅ Secure flag for HTTPS (configurable)
- ✅ Account lockout after failed attempts
- ✅ Session timeout (30 minutes)

### 2. **Authorization & Access Control**
- ✅ Session validation on protected routes
- ✅ User identification from session
- ✅ Permission checking before resource access
- ✅ Audit logging of all actions
- ✅ User activity tracking

### 3. **Input Validation & Sanitization**
- ✅ Email format validation (RFC compliant)
- ✅ Username format validation (alphanumeric + underscore)
- ✅ Password strength validation
- ✅ Length validation on all inputs
- ✅ HTML tag removal (XSS prevention)
- ✅ Special character escaping
- ✅ Payload size limits (10KB)

### 4. **Database Security**
- ✅ Parameterized queries (SQL injection prevention)
- ✅ Prepared statements
- ✅ Never store plain text passwords
- ✅ Input validation before database operations
- ✅ SQLite proper permissions

### 5. **Transport Security**
- ✅ HTTPS recommended for production
- ✅ Strict-Transport-Security header
- ✅ Content-Security-Policy header
- ✅ X-Frame-Options (clickjacking prevention)
- ✅ X-Content-Type-Options (MIME sniffing prevention)
- ✅ CORS with whitelist

### 6. **Session Security**
- ✅ HttpOnly cookies
- ✅ SameSite=Strict (CSRF prevention)
- ✅ Secure flag (HTTPS only in production)
- ✅ Session timeout
- ✅ Regeneration on login
- ✅ Destruction on logout

### 7. **Error Handling**
- ✅ Generic error messages (no info disclosure)
- ✅ Detailed logging (internal only)
- ✅ Proper HTTP status codes
- ✅ No sensitive data in errors

---

## ⚔️ Threat Hardening Measures

### 1. **Cross-Site Scripting (XSS) Prevention**
```javascript
// Input Sanitization
Input: "<img src=x onerror='alert(1)'>"
Output: "&lt;img src=x onerror=&#x27;alert(1)&#x27;&gt;"

// HttpOnly Cookies
Set-Cookie: connect.sid=...; HttpOnly; Secure; SameSite=Strict

// Content-Security-Policy
Content-Security-Policy: default-src 'self'
```

### 2. **SQL Injection Prevention**
```javascript
// Parameterized Queries
✅ GOOD:
db.run(
  'SELECT * FROM users WHERE username = ?',
  [username],  // Parameter passed separately
  callback
)

❌ BAD:
db.run(
  `SELECT * FROM users WHERE username = '${username}'`  // String interpolation
)
```

### 3. **Cross-Site Request Forgery (CSRF) Prevention**
```
SameSite Cookie Policy: Strict
// Prevents cross-origin cookie inclusion

Referrer-Policy: strict-origin-when-cross-origin
// Controls referrer information leakage
```

### 4. **Clickjacking Prevention**
```
X-Frame-Options: DENY
// Prevents embedding site in iframe
```

### 5. **MIME Sniffing Prevention**
```
X-Content-Type-Options: nosniff
// Browser won't sniff content type
```

### 6. **Brute Force Attack Prevention**
```javascript
// Account Lockout
Failed Attempt 1-4: Normal rejection
Failed Attempt 5: Account locked for 30 minutes
Failed Attempt Reset: On successful login

// Rate Limiting (configured in security.js)
Max requests per time window enforced
```

### 7. **Timing Attack Prevention**
```javascript
// Constant-Time Comparison
bcryptjs.compare(password, hash)
// Uses constant-time algorithm
// Prevents timing-based password guessing
```

### 8. **Information Disclosure Prevention**
```
Generic Error Messages:
❌ "User 'john_doe' does not exist"
✅ "Invalid username or password"

No Stack Traces in Production:
All errors logged internally, generic message returned
```

### 9. **Weak Cryptography Prevention**
```javascript
// Strong Password Hashing
Algorithm: bcryptjs
Salt Rounds: 10 (configurable)
Cost Factor: Automatically increases over time

// Session Secrets
Random, long, securely generated
Requires environment variable configuration
```

### 10. **Unvalidated Input Prevention**
```javascript
Every Input Validated:
├─ Email: RFC compliance check
├─ Username: Format & length validation
├─ Password: Strength requirements
├─ Names: Length & character validation
└─ All: Sanitization & type checking
```

---

## 📊 Security Headers Summary

| Header | Value | Purpose |
|--------|-------|---------|
| X-Frame-Options | DENY | Clickjacking prevention |
| X-Content-Type-Options | nosniff | MIME sniffing prevention |
| X-XSS-Protection | 1; mode=block | XSS protection (legacy browsers) |
| Strict-Transport-Security | max-age=31536000 | Force HTTPS |
| Content-Security-Policy | default-src 'self' | XSS prevention |
| Referrer-Policy | strict-origin-when-cross-origin | Referrer control |
| Permissions-Policy | geolocation=(), microphone=() | Feature restriction |

---

## 🧪 Testing the Application

### Test Credentials

```
Username: test_user
Password: TestPassword123!
Email: test@example.com
```

### Security Test Cases

```
1. Registration Validation Tests
   ✓ Short username (< 3 chars) - Should fail
   ✓ Invalid email format - Should fail
   ✓ Weak password - Should fail with specific errors
   ✓ Duplicate username - Should fail
   ✓ Duplicate email - Should fail

2. Login Security Tests
   ✓ Invalid username - Should fail
   ✓ Invalid password - Should fail
   ✓ Multiple failed attempts - Account should lock
   ✓ Locked account - Cannot login for 30 minutes

3. Session Tests
   ✓ Logout clears session - Should redirect to home
   ✓ Protected route without session - Should return 401
   ✓ Session timeout - After 30 minutes of inactivity

4. Input Validation Tests
   ✓ XSS attempts in username - Should be sanitized
   ✓ SQL injection in password - Should be escaped
   ✓ Large payload - Should be rejected (10KB limit)
```

---

## 🔧 Configuration

### Environment Variables (.env)

```env
# Server
NODE_ENV=development|production
PORT=3000

# Session
SESSION_SECRET=your_long_random_secret_key_here

# Database
DATABASE_PATH=./data/users.db

# Password Hashing
BCRYPT_ROUNDS=10  # Higher = slower but more secure (use 12+ in production)
```

### Database Connection

SQLite database automatically created at `./data/users.db` with three tables:

1. **users**: User account information and security fields
2. **sessions**: Active session tracking
3. **audit_logs**: Event and action logging

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Change PORT in .env or use:
PORT=3001 npm start
```

### Database Lock Error
```bash
# Delete corrupted database and restart:
rm ./data/users.db
npm start
```

### Session Not Working
```bash
# Check if SESSION_SECRET is set in .env
# Clear browser cookies and login again
```

### CORS Errors
```bash
# Add your domain to allowedOrigins in src/middleware/security.js
```

---

## 📈 Scaling & Production Recommendations

### For Production Environment:

1. **Use HTTPS**: Set `secure: true` in session cookie config
2. **Strong Session Secret**: Generate with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
3. **Database**: Replace SQLite with PostgreSQL/MySQL
4. **Session Store**: Use Redis instead of memory storage
5. **Rate Limiting**: Implement API rate limiting
6. **Monitoring**: Add application monitoring and alerting
7. **Secrets Management**: Use environment-based secrets
8. **SSL Certificates**: Obtain from Let's Encrypt
9. **BCRYPT_ROUNDS**: Increase to 12-14 for production
10. **Audit Logs**: Persist to external logging service

### Deployment Checklist:

- [ ] Change NODE_ENV to 'production'
- [ ] Generate new SESSION_SECRET
- [ ] Update BCRYPT_ROUNDS to 12+
- [ ] Set up HTTPS/SSL
- [ ] Configure external database
- [ ] Set up Redis for sessions
- [ ] Enable rate limiting
- [ ] Configure logging service
- [ ] Add monitoring and alerting
- [ ] Run security audit
- [ ] Test all authentication flows
- [ ] Backup database regularly

---

## 📚 Security References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [Bcryptjs Documentation](https://github.com/dcodeIO/bcrypt.js)

---

## 📄 License

This project is provided as-is for educational purposes.

---

## 📞 Support

For issues or questions, please review the security implementation files and comments in the source code.

**Last Updated**: February 24, 2026

---

## 💡 Key Takeaways

This secure web application demonstrates:

1. **Security is a process, not a product** - Multiple layers of defense
2. **Defense in depth** - Never rely on a single security mechanism
3. **Least privilege** - Auth checks on every protected route
4. **Secure by default** - HttpOnly cookies, parameterized queries
5. **Fail securely** - Generic error messages, detailed internal logs
6. **Input validation** - Whitelist, don't blacklist
7. **Output encoding** - Sanitize all untrusted output
8. **Secure storage** - Never store plain text passwords
9. **Monitoring & logging** - Track all security events
10. **Regular updates** - Keep dependencies current

**Remember**: Security is a journey, not a destination. Always stay informed about emerging threats and best practices!

