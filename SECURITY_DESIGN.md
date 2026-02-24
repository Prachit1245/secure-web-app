# Security Design & Architecture Report

## Executive Summary

This document provides a comprehensive overview of the security architecture, design decisions, and implementation details for the Secure Web Application. The application implements multiple layers of security controls addressing the OWASP Top 10 vulnerabilities and industry best practices.

---

## 1. Authentication Architecture

### 1.1 Password Hashing Strategy

**Implementation**: bcryptjs with adaptive cost factor

```
Plaintext Password: "SecurePass123!"
                    ↓
           bcryptjs.genSalt(10)
                    ↓
Hashed Output: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36DRZlG2
```

**Why bcryptjs?**
- Adaptive cost factor: Salt rounds increase over time as computing power grows
- Automatic salting: Each password gets unique random salt
- Constant-time comparison: Prevents timing attacks
- Industry standard: Recommended by OWASP and security experts
- Memory hard: Resistant to GPU/ASIC attacks

**Configuration**:
- Salt Rounds: 10 (configurable via env)
- Algorithm: bcrypt (Blowfish cipher)
- Output Format: $2a$ (version identifier)

### 1.2 Session Management

```
User Login Request
    ↓
Credentials Verified (bcrypt compare)
    ↓
Session Created (express-session)
    ↓
HttpOnly Cookie Generated
    ↓
Cookie Settings:
    - HttpOnly: true (XSS protection)
    - Secure: true (HTTPS only in production)
    - SameSite: Strict (CSRF protection)
    - MaxAge: 30 minutes
    - Path: /
    ↓
Cookie Stored in Browser
    ↓
User Can Access Protected Routes
    ↓
Session Expires (30 min inactivity)
    ↓
User Must Login Again
```

### 1.3 Account Lockout Mechanism

```
Login Attempt:
    ├─ Attempt 1-4 (Failed): 
    │   ├─ Increment failed_attempts
    │   ├─ Reject login
    │   └─ Log failed attempt
    │
    ├─ Attempt 5+ (Failed):
    │   ├─ Set locked_until = NOW + 30 minutes
    │   ├─ Reject login
    │   └─ Tell user account is locked
    │
    └─ Successful Login:
        ├─ Reset failed_attempts = 0
        ├─ Clear locked_until
        ├─ Update last_login
        └─ Create session & return user
```

---

## 2. Authorization Architecture

### 2.1 Access Control Flow

```
REQUEST ARRIVES
    ↓
[Public Route?] → YES → Process Request
    ↓ NO
[Valid Session?] → NO → Return 401 Unauthorized
    ↓ YES
[Extract User ID]
    ↓
[User Exists?] → NO → Return 404 Not Found
    ↓ YES
[Has Permission?] → NO → Return 403 Forbidden
    ↓ YES
PROCESS REQUEST & RESPOND
```

### 2.2 Protected Routes

| Route | Method | Auth Required | Description |
|-------|--------|---------------|-------------|
| /api/auth/register | POST | ❌ No | Create new user |
| /api/auth/login | POST | ❌ No | Authenticate user |
| /api/auth/logout | POST | ✅ Yes | Destroy session |
| /api/auth/profile | GET | ✅ Yes | Get user profile |
| /api/dashboard | GET | ✅ Yes | Dashboard access |

---

## 3. Input Validation & Sanitization

### 3.1 Validation Framework

```javascript
INPUT RECEIVED
    ↓
STEP 1: TYPE CHECK
    └─ Is it string? Is it array? Object?
    ↓
STEP 2: LENGTH VALIDATION
    └─ Min/Max length checks
    ↓
STEP 3: FORMAT VALIDATION
    ├─ Email: RFC compliance
    ├─ Username: Regex pattern match
    ├─ Password: Strength requirements
    └─ Names: Alphanumeric + spaces
    ↓
STEP 4: SANITIZATION
    ├─ Remove HTML tags
    ├─ Escape special characters
    └─ Trim whitespace
    ↓
STEP 5: PARAMETERIZED QUERY
    └─ Pass as parameter, not string interpolation
    ↓
ACCEPTED & STORED
```

### 3.2 Validation Rules

#### Email Validation
```
Pattern: RFC 5322 compliant
Library: validator.isEmail()
Example Valid:
  - user@example.com
  - john.doe+tag@company.co.uk
  
Example Invalid:
  - plainaddress
  - @example.com
  - user@.com
```

#### Username Validation
```
Pattern: ^[a-zA-Z0-9_]{3,20}$
Rules:
  - Minimum 3 characters
  - Maximum 20 characters
  - Only alphanumeric and underscore
  
Example Valid:
  - john_doe
  - user123
  - test_user_001
  
Example Invalid:
  - ab (too short)
  - user-name (hyphen not allowed)
  - user@domain (special chars not allowed)
  - a_very_long_username_that_exceeds_limit (too long)
```

#### Password Strength Requirements
```
Requirements:
  ✓ Minimum 8 characters
  ✓ At least 1 UPPERCASE letter (A-Z)
  ✓ At least 1 lowercase letter (a-z)
  ✓ At least 1 digit (0-9)
  ✓ At least 1 special character (!@#$%^&*)

Example Valid:
  - SecurePass123!
  - MyP@ssw0rd
  - Qwerty123@

Example Invalid:
  - password (no uppercase, no digit, no special char)
  - Password1 (no special char)
  - PASSWORD123! (no lowercase)
  - Pass@123 (only 8 chars, valid actually)
  - Pass! (too short, no digit)
```

### 3.3 XSS Prevention

```javascript
// Input Sanitization Example
Input: <img src=x onerror=alert('XSS')>

Processing:
  1. Detect HTML tags: YES
  2. Remove < and >: imgSrc=xonerror=alert(&#x27;XSS&#x27;)
  3. Escape quotes: imgSrc=xonerror=alert(&#x27;XSS&#x27;)
  4. Trim: imgSrc=xonerror=alert(&#x27;XSS&#x27;)

Output: imgSrc=xonerror=alert(&#x27;XSS&#x27;)
Result: No HTML execute, displayed as text
```

### 3.4 SQL Injection Prevention

```javascript
// ❌ VULNERABLE CODE (Never do this)
db.run(`SELECT * FROM users WHERE username = '${username}'`)

// ✅ SECURE CODE (Always use parameters)
db.run(
  `SELECT * FROM users WHERE username = ?`,
  [username]  // Parameter passed separately
)

// Attack example prevention:
Attacker input: ' OR '1'='1
❌ Vulnerable: SELECT * FROM users WHERE username = '' OR '1'='1'
✅ Secure: SELECT * FROM users WHERE username = '\' OR \'1\'=\'1'
```

---

## 4. Session Handling & Security

### 4.1 Cookie Configuration

```javascript
cookie: {
  secure: true,        // HTTPS only (false for localhost dev)
  httpOnly: true,      // JavaScript cannot access
  sameSite: 'Strict',  // No cross-site requests
  maxAge: 1800000      // 30 minutes in milliseconds
}
```

**Why each setting matters:**

- **secure: true**
  - Prevents transmission over unencrypted HTTP
  - MITM (Man-in-the-Middle) attack prevention
  - False in development (localhost not HTTPS)

- **httpOnly: true**
  - JavaScript cannot access via document.cookie
  - XSS attacks cannot steal session tokens
  - Most critical cookie security feature

- **sameSite: 'Strict'**
  - Browser won't send cookie to cross-origin requests
  - CSRF (Cross-Site Request Forgery) prevention
  - Blocks third-party cookie usage

- **maxAge: 1800000 (30 minutes)**
  - Session automatically expires after 30 minutes
  - Forces re-authentication periodically
  - Reduces window of session hijacking risk

### 4.2 Session Lifecycle

```
USER LOGIN
    ↓
SESSION CREATED
  Properties:
    - userId
    - username
    - createdAt
    - lastActivity
    ↓
APPLICATION USAGE (30 minutes)
    ↓
30 MINUTE INACTIVITY TIMEOUT
    ↓
SESSION DESTROYED
    ↓
USER REDIRECTED TO LOGIN
    ↓
MUST RE-AUTHENTICATE
```

### 4.3 Audit Logging

All security events logged to audit_logs table:

```
Events Logged:
├─ USER_REGISTERED
├─ USER_LOGIN
├─ USER_LOGOUT
├─ LOGIN_FAILED
├─ PROFILE_VIEWED
├─ ACCOUNT_LOCKED
└─ SUSPICIOUS_ACTIVITY

Log Entry Structure:
{
  id: integer,
  user_id: integer (nullable for login failures),
  action: string,
  ip_address: string,
  details: string,
  created_at: timestamp
}
```

---

## 5. Database Security

### 5.1 Database Schema

#### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,  -- bcrypt hash, never plaintext
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_login DATETIME,
  failed_attempts INTEGER DEFAULT 0,  -- For brute force protection
  locked_until DATETIME,  -- Account lockout timestamp
  is_active INTEGER DEFAULT 1
);
```

#### Sessions Table
```sql
CREATE TABLE sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  session_token TEXT UNIQUE NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,
  is_active INTEGER DEFAULT 1,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

#### Audit Logs Table
```sql
CREATE TABLE audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  action TEXT NOT NULL,
  ip_address TEXT,
  details TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### 5.2 Parameterized Queries

All database queries use parameters:

```javascript
// Example 1: SELECT
const user = await new Promise((resolve, reject) => {
  db.get(
    'SELECT id, username FROM users WHERE username = ?',
    [username],  // Parameter passed separately
    (err, row) => {
      if (err) reject(err);
      else resolve(row);
    }
  );
});

// Example 2: INSERT
await new Promise((resolve, reject) => {
  db.run(
    'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
    [username, email, hashedPassword],  // Parameters
    (err) => {
      if (err) reject(err);
      else resolve();
    }
  );
});

// Example 3: UPDATE
await new Promise((resolve, reject) => {
  db.run(
    'UPDATE users SET failed_attempts = 0 WHERE id = ?',
    [userId],  // Parameter
    (err) => {
      if (err) reject(err);
      else resolve();
    }
  );
});
```

---

## 6. Threat Model Analysis

### OWASP Top 10 Mitigation

| Threat | Mitigation |
|--------|-----------|
| **A1: Injection** | Parameterized queries, input validation |
| **A2: Broken Auth** | bcryptjs, session management, account lockout |
| **A3: Sensitive Data** | HTTPS, HttpOnly cookies, no hardcoded secrets |
| **A4: XML External** | Not applicable (no XML parsing) |
| **A5: Broken Access** | Auth middleware on protected routes |
| **A6: Security Config** | Helmet.js, security headers |
| **A7: XSS** | Input sanitization, output encoding |
| **A8: Deserialization** | No unsafe deserialization |
| **A9: Components** | Regular npm audit, dependency updates |
| **A10: Logging** | Comprehensive audit logging |

### Attack Vectors & Defenses

#### 1. Brute Force Attacks
```
Attack: Multiple password guesses
Defense 1: Account lockout (5 failed attempts)
Defense 2: 30-minute lockout duration
Defense 3: Audit logging
Defense 4: Rate limiting (can be added)
```

#### 2. Timing Attacks
```
Attack: Analyze bcrypt comparison time variations
Defense: bcryptjs uses constant-time comparison
Result: Password guess attempts take same time regardless
```

#### 3. XSS Attacks
```
Attack: Inject malicious JavaScript
Defense 1: Input sanitization
Defense 2: Output encoding
Defense 3: HttpOnly cookies
Defense 4: Content-Security-Policy header
```

#### 4. CSRF Attacks
```
Attack: Cross-site requests using user's session
Defense 1: SameSite=Strict cookie
Defense 2: Origin validation
Defense 3: Referrer-Policy header
```

#### 5. Session Hijacking
```
Attack: Steal session token
Defense 1: Secure flag (HTTPS only)
Defense 2: HttpOnly flag (JS cannot access)
Defense 3: Short expiration (30 minutes)
Defense 4: Regeneration on login
```

#### 6. Password Attacks
```
Attack: Guess weak passwords
Defense 1: Password strength requirements
Defense 2: Account lockout
Defense 3: No common patterns allowed
```

#### 7. Information Disclosure
```
Attack: Get detailed error messages
Defense: Generic error messages to users
         Detailed logs for administrators
         Stack traces never exposed
```

---

## 7. Security Headers

### Content Security Policy (CSP)
```
default-src 'self'
script-src 'self'
style-src 'self' 'unsafe-inline'
img-src 'self' data:
```

Impact:
- Blocks inline scripts (except necessary ones)
- Only allows resources from same origin
- Prevents unauthorized script loading

### X-Frame-Options
```
X-Frame-Options: DENY
```
Impact:
- Page cannot be framed in iframes
- Prevents clickjacking attacks

### X-Content-Type-Options
```
X-Content-Type-Options: nosniff
```
Impact:
- Browser won't sniff content type
- Prevents document type confusion

### Strict-Transport-Security
```
Strict-Transport-Security: max-age=31536000; includeSubDomains
```
Impact:
- Browser enforces HTTPS for 1 year
- MITM attacks over HTTP prevented

---

## 8. Deployment Security Checklist

### Pre-Deployment
- [ ] Change all default values
- [ ] Generate strong SESSION_SECRET
- [ ] Enable HTTPS/SSL
- [ ] Set NODE_ENV=production
- [ ] Update BCRYPT_ROUNDS to 12+
- [ ] Configure external database
- [ ] Set up Redis for sessions
- [ ] Enable security headers

### Post-Deployment
- [ ] Verify HTTPS only
- [ ] Check security headers
- [ ] Test authentication flows
- [ ] Monitor audit logs
- [ ] Set up alerting
- [ ] Regular backups
- [ ] Dependency updates
- [ ] Security scanning

---

## 9. Key Security Decisions

### Why bcryptjs over other algorithms?

| Algorithm | Cost | Benefit |
|-----------|------|---------|
| **bcriptjs** | Medium | Adaptive, industry standard |
| MD5 | None | AVOID - Broken, fast hash cracking |
| SHA-256 | Low | Weak for passwords (too fast) |
| PBKDF2 | Medium | Good, older than bcrypt |
| Argon2 | High | Newer, more resistant to GPU attacks |

**Decision**: bcryptjs chosen for balance of security, adoption, and simplicity.

### Why Session-Based vs JWT?

| Feature | Session | JWT |
|---------|---------|-----|
| State | Server-side | Stateless |
| Revocation | Instant | Delayed |
| XSS Risk | Lower (HttpOnly) | Higher |
| CSRF Risk | With proper headers | Lower |
| Scalability | Need store | Easier |

**Decision**: Session-based chosen for security, especially HttpOnly cookie protection.

---

## 10. Monitoring & Incident Response

### Key Metrics to Monitor

```
1. Failed Login Attempts
   Alert if: > 50 per minute from single IP
   
2. Account Lockouts
   Alert if: > 10 per hour
   
3. Session Timeouts
   Monitor: Normal range
   
4. Error Rates
   Alert if: > 5% non-400/401 errors
   
5. Response Times
   Alert if: > 1000ms average
```

### Incident Response

```
INCIDENT DETECTED
    ↓
SEVERITY ASSESSMENT
├─ Low: Log & monitor
├─ Medium: Notify admin, investigate
└─ Critical: Shutdown, investigate, restore
    ↓
EVIDENCE COLLECTION
├─ Audit logs review
├─ Session analysis
└─ IP/User tracking
    ↓
REMEDIATION
├─ User account actions
├─ IP blocking (if needed)
└─ Security update
    ↓
POST-INCIDENT
├─ Root cause analysis
├─ Documentation
└─ Prevention measures
```

---

## Conclusion

This application demonstrates enterprise-grade security practices suitable for protecting user data and preventing common attacks. The multi-layered approach ensures that no single vulnerability can compromise the system.

**Security Principles Implemented:**
1. ✅ Least Privilege - Users only get necessary access
2. ✅ Defense in Depth - Multiple overlapping controls
3. ✅ Fail Securely - Errors don't leak information
4. ✅ Complete Mediation - Every request validated
5. ✅ Open Design - Security through proper design
6. ✅ Separation of Concerns - Modular security layers

The application is ready for production use with the recommended hardening measures applied.

