# 📡 API Testing & Integration Guide

Complete guide for testing all API endpoints of the Secure Web Application.

---

## Table of Contents

1. [Setup](#setup)
2. [Base Configuration](#base-configuration)
3. [Authentication Endpoints](#authentication-endpoints)
4. [Protected Endpoints](#protected-endpoints)
5. [Error Scenarios](#error-scenarios)
6. [Testing Tools](#testing-tools)
7. [Postman Collection](#postman-collection)

---

## Setup

### Prerequisites
- Server running: `npm start`
- Base URL: `http://localhost:3000`
- API Base: `http://localhost:3000/api`
- Browser with Developer Tools (F12)
- Optional: Postman, cURL, or Insomnia

---

## Base Configuration

### Headers (Usually Automatic)
```
Content-Type: application/json
```

### Cookies
Sessions are stored in httpOnly cookies automatically. In Postman, enable "Automatically follow redirects" and "Store cookies".

### Environment Variables (for testing)
```
base_url: http://localhost:3000/api
username: testuser
password: TestPass123!
```

---

## Authentication Endpoints

### 1. Register New User

**Endpoint:**
```
POST /api/auth/register
```

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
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

**Error Responses:**

*Invalid Email Format*
```json
{
  "success": false,
  "message": "Invalid email format"
}
```

*Username Too Short*
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": ["Username must be between 3 and 20 characters"]
}
```

*Weak Password*
```json
{
  "success": false,
  "message": "Password does not meet security requirements",
  "errors": [
    "Password must be at least 8 characters long",
    "Password must contain at least one uppercase letter"
  ]
}
```

*Username Already Exists*
```json
{
  "success": false,
  "message": "Username already exists"
}
```

**Test Cases:**

```javascript
// Test 1: Successful Registration
POST /api/auth/register
{
  "username": "newuser123",
  "email": "newuser@example.com",
  "password": "ValidPass123!",
  "first_name": "New",
  "last_name": "User"
}
✓ Expected: 201 success

// Test 2: Missing Required Field
POST /api/auth/register
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "ValidPass123!"
  // Missing first_name and last_name
}
✗ Expected: 400 error

// Test 3: Weak Password (No Uppercase)
POST /api/auth/register
{
  "username": "testuser2",
  "email": "test2@example.com",
  "password": "validpass123!",
  "first_name": "Test",
  "last_name": "User"
}
✗ Expected: 400 error with password requirements

// Test 4: Duplicate Username
POST /api/auth/register
{
  "username": "john_doe",  // Already registered
  "email": "different@example.com",
  "password": "ValidPass123!",
  "first_name": "Jane",
  "last_name": "Doe"
}
✗ Expected: 409 conflict error
```

---

### 2. Login User

**Endpoint:**
```
POST /api/auth/login
```

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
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

**Response Headers (includes):**
```
Set-Cookie: connect.sid=...; Path=/; HttpOnly; Secure; SameSite=Strict
```

**Error Responses:**

*Invalid Credentials*
```json
{
  "success": false,
  "message": "Invalid username or password"
}
```

*Account Locked*
```json
{
  "success": false,
  "message": "Account is temporarily locked. Try again later."
}
```

**Test Cases:**

```javascript
// Test 1: Valid Credentials
POST /api/auth/login
{
  "username": "john_doe",
  "password": "SecurePass123!"
}
✓ Expected: 200 success with user data

// Test 2: Wrong Password
POST /api/auth/login
{
  "username": "john_doe",
  "password": "WrongPassword123!"
}
✗ Expected: 401 error

// Test 3: Non-existent User
POST /api/auth/login
{
  "username": "nonexistent",
  "password": "SomePass123!"
}
✗ Expected: 401 error

// Test 4: Multiple Failed Attempts (Account Lock)
POST /api/auth/login (attempt 1)
POST /api/auth/login (attempt 2)
POST /api/auth/login (attempt 3)
POST /api/auth/login (attempt 4)
POST /api/auth/login (attempt 5)
✗ Expected: 401 error "Account is temporarily locked"

// Test 5: After Successful Login
POST /api/auth/login
{
  "username": "john_doe",
  "password": "SecurePass123!"
}
✓ Cookie Set: connect.sid (HttpOnly flag set)
```

---

## Protected Endpoints

### 3. Get User Profile

**Endpoint:**
```
GET /api/auth/profile
```

**Authentication:** ✅ Required (Session Cookie)

**Request Headers:**
```
Cookie: connect.sid=...  (automatic if logged in)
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

**Unauthorized Response (401):**
```json
{
  "success": false,
  "message": "Not authenticated. Please log in."
}
```

**Test Cases:**

```javascript
// Test 1: Get Profile While Logged In
GET /api/auth/profile
Cookie: connect.sid=...
✓ Expected: 200 with user profile

// Test 2: Get Profile Without Session
GET /api/auth/profile
✗ Expected: 401 unauthorized

// Test 3: Get Profile With Invalid Session
GET /api/auth/profile
Cookie: connect.sid=invalid_or_expired
✗ Expected: 401 unauthorized
```

---

### 4. Logout User

**Endpoint:**
```
POST /api/auth/logout
```

**Authentication:** ✅ Required (Session Cookie)

**Request Headers:**
```
Content-Type: application/json
Cookie: connect.sid=...
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

**Response Headers:**
```
Set-Cookie: connect.sid=; Path=/; HttpOnly; Expires=Thu, 01 Jan 1970
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Not authenticated. Please log in."
}
```

**Test Cases:**

```javascript
// Test 1: Logout While Logged In
POST /api/auth/logout
Cookie: connect.sid=...
✓ Expected: 200 success
✓ Cookie cleared (expires in past)

// Test 2: Logout Without Session
POST /api/auth/logout
✗ Expected: 401 unauthorized

// Test 3: Access Profile After Logout
POST /api/auth/logout
✓ Response: 200
GET /api/auth/profile
✗ Expected: 401 (session destroyed)
```

---

### 5. Dashboard Endpoint

**Endpoint:**
```
GET /api/dashboard
```

**Authentication:** ✅ Required (Session Cookie)

**Success Response (200):**
```json
{
  "success": true,
  "message": "Welcome to secure dashboard",
  "user": "john_doe"
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Not authenticated. Please log in."
}
```

---

## Error Scenarios

### Common Error Codes

| Code | Message | Cause |
|------|---------|-------|
| 201 | User registered successfully | Registration successful |
| 200 | Login/Profile successful | Operation successful |
| 400 | Validation failed | Invalid input data |
| 401 | Not authenticated | Missing/invalid session |
| 404 | User not found | User deleted or never existed |
| 409 | Username already exists | Duplicate username/email |
| 429 | Account locked | Too many failed login attempts |
| 500 | Internal Server Error | Server-side error |

### Test Invalid Inputs

**Test XSS Prevention:**
```javascript
POST /api/auth/register
{
  "username": "<script>alert('XSS')</script>",
  "email": "test@example.com",
  "password": "ValidPass123!",
  "first_name": "Test",
  "last_name": "User"
}
✓ Expected: Username sanitized, no script execution
```

**Test SQL Injection Prevention:**
```javascript
POST /api/auth/login
{
  "username": "' OR '1'='1",
  "password": "anything"
}
✓ Expected: Invalid credentials error (query properly escaped)
```

**Test Payload Size Limit:**
```javascript
POST /api/auth/register
Body: 15MB JSON (exceeds 10KB limit)
✗ Expected: 413 Payload Too Large
```

---

## Testing Tools

### Using cURL (Command Line)

**Register:**
```powershell
curl -X POST http://localhost:3000/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{
    "username":"testuser",
    "email":"test@example.com",
    "password":"TestPass123!",
    "first_name":"Test",
    "last_name":"User"
  }'
```

**Login:**
```powershell
curl -X POST http://localhost:3000/api/auth/login `
  -H "Content-Type: application/json" `
  -c cookies.txt `
  -d '{
    "username":"testuser",
    "password":"TestPass123!"
  }'
```

**Get Profile (with saved cookies):**
```powershell
curl http://localhost:3000/api/auth/profile `
  -b cookies.txt
```

**Logout:**
```powershell
curl -X POST http://localhost:3000/api/auth/logout `
  -b cookies.txt
```

### Using Browser DevTools

**Network Tab:**
1. Open DevTools (F12)
2. Go to Network tab
3. Click buttons on website
4. Observe requests and responses
5. Check response headers for Set-Cookie
6. Check request cookies

**Console Tab:**
```javascript
// Make API calls from console
fetch('http://localhost:3000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'testuser',
    email: 'test@example.com',
    password: 'TestPass123!',
    first_name: 'Test',
    last_name: 'User'
  }),
  credentials: 'include'
})
.then(r => r.json())
.then(d => console.log(d))
```

### Using Postman

**Import Collection:**
1. Copy the Postman collection below
2. Open Postman
3. Click Import > Paste Raw Text
4. Paste collection JSON
5. Execute requests

---

## Postman Collection

Save this as `SecureApp.postman_collection.json`:

```json
{
  "info": {
    "name": "Secure Web Application API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Register User",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\"username\":\"john_doe\",\"email\":\"john@example.com\",\"password\":\"SecurePass123!\",\"first_name\":\"John\",\"last_name\":\"Doe\"}"
        },
        "url": {
          "raw": "{{base_url}}/auth/register",
          "host": ["{{base_url}}"],
          "path": ["auth", "register"]
        }
      }
    },
    {
      "name": "Login User",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\"username\":\"john_doe\",\"password\":\"SecurePass123!\"}"
        },
        "url": {
          "raw": "{{base_url}}/auth/login",
          "host": ["{{base_url}}"],
          "path": ["auth", "login"]
        }
      }
    },
    {
      "name": "Get Profile",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "{{base_url}}/auth/profile",
          "host": ["{{base_url}}"],
          "path": ["auth", "profile"]
        }
      }
    },
    {
      "name": "Logout User",
      "request": {
        "method": "POST",
        "header": [],
        "url": {
          "raw": "{{base_url}}/auth/logout",
          "host": ["{{base_url}}"],
          "path": ["auth", "logout"]
        }
      }
    },
    {
      "name": "Dashboard",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "{{base_url}}/dashboard",
          "host": ["{{base_url}}"],
          "path": ["dashboard"]
        }
      }
    }
  ],
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:3000/api"
    }
  ]
}
```

---

## Automated Test Sequence

**Step-by-Step Test Flow:**

```javascript
// 1. Register new user
POST /api/auth/register ✓

// 2. Try to register same user again
POST /api/auth/register (duplicate)
✗ Expected: 409 Conflict

// 3. Login with correct credentials
POST /api/auth/login ✓
← Cookie: connect.sid set

// 4. Access protected route
GET /api/auth/profile ✓
→ Cookie: connect.sid sent

// 5. Logout
POST /api/auth/logout ✓
← Cookie: connect.sid cleared

// 6. Try protected route after logout
GET /api/auth/profile ✗
Expected: 401 Unauthorized

// 7. Try login with wrong password
POST /api/auth/login (wrong pass)
✗ Expected: 401 Unauthorized (attempt 1)

// Repeat step 7 five times total
✗ Expected on attempt 5: "Account temporarily locked"
```

---

## Performance Testing

**Load Testing Parameters:**

```
Total Requests: 1000
Concurrent Users: 10
Ramp-up Time: 30 seconds
Hold Time: 60 seconds
Duration: 150 seconds

Expected Results:
- 95% response time: < 500ms
- 99% response time: < 1000ms
- Error rate: < 1%
```

---

## Security Testing Scenarios

### SQL Injection Tests
```javascript
// Attempt 1
username: "admin' OR '1'='1"
password: "anything"

// Attempt 2
username: "'; DROP TABLE users;--"
password: "anything"

// Attempt 3
email: "test@example.com' OR '1'='1"

✓ Expected: All rejected with "Invalid credentials"
```

### XSS Tests
```javascript
// Attempt 1
username: "<img src=x onerror='alert(1)'>"

// Attempt 2
first_name: "<script>alert('XSS')</script>"

// Attempt 3
password: "Pass<script>alert(1)</script>123!"

✓ Expected: Input sanitized, no script execution
```

### CSRF Tests
```
Make request from different domain
✓ Expected: SameSite=Strict prevents cookie inclusion
✗ Request fails (intentionally)
```

---

## Verification Checklist

- [ ] Register endpoint creates user successfully
- [ ] Login endpoint creates session
- [ ] Session cookie is HttpOnly
- [ ] Session cookie is SameSite=Strict
- [ ] Protected routes require authentication
- [ ] Logout destroys session
- [ ] Failed login attempts are tracked
- [ ] Account locks after 5 failed attempts
- [ ] XSS attempts are sanitized
- [ ] SQL injection attempts are escaped
- [ ] Password strength requirements enforced
- [ ] Duplicate username/email prevented
- [ ] Generic error messages (no info disclosure)
- [ ] All responses have correct HTTP status codes

---

## Conclusion

This guide provides comprehensive testing for all API endpoints. Regular testing ensures the application maintains its security posture and functions correctly.

