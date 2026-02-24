# 🚀 Quick Start Guide

Get the Secure Web Application running in 5 minutes!

## Prerequisites

- **Node.js 16+** - Download from [nodejs.org](https://nodejs.org/)
- **npm** - Installed automatically with Node.js
- **Windows/Mac/Linux** - Works on all platforms

### Verify Installation

```powershell
# Check Node.js version
node --version    # Should be 16 or higher

# Check npm version
npm --version     # Should be 7 or higher
```

---

## Installation Steps

### 1. Navigate to Project Directory

```powershell
cd "c:\Users\ADMIN\INTERN 1\secure-web-app"
```

### 2. Install Dependencies

```powershell
npm install
```

This installs:
- **express** - Web server framework
- **express-session** - Session management
- **bcryptjs** - Password hashing
- **sqlite3** - Database
- **helmet** - Security headers
- **validator** - Input validation
- **cors** - Cross-Origin Resource Sharing
- **dotenv** - Environment variables

Expected output:
```
added 185 packages in 23.4s
```

### 3. Create Data Directory

```powershell
mkdir data
```

This creates the folder for SQLite database.

### 4. Review Environment Variables

The `.env` file should contain:
```
NODE_ENV=development
PORT=3000
SESSION_SECRET=your_super_secret_session_key_change_this_in_production
DATABASE_PATH=./data/users.db
BCRYPT_ROUNDS=10
```

### 5. Start the Server

```powershell
npm start
```

On successful start, you'll see:
```
========================================
Secure Web Application
========================================
Environment: development
Server running on: http://localhost:3000
========================================
```

### 6. Access the Application

Open your browser and go to:
```
http://localhost:3000
```

---

## First Time Usage

### Create Your Test Account

1. On the home page, click **"Register"**
2. Fill in the registration form:
   - **First Name**: John
   - **Last Name**: Doe
   - **Username**: john_doe
   - **Email**: john@example.com
   - **Password**: TestPassword123!

3. Click **"Create Account"**
4. Click **"Login"** and enter your credentials
5. View your secure dashboard

### Password Requirements

Your password must have:
- ✓ At least 8 characters
- ✓ One uppercase letter (A-Z)
- ✓ One lowercase letter (a-z)
- ✓ One number (0-9)
- ✓ One special character (!@#$%^&*)

**Example**: `SecurePass123!`

---

## File Structure

```
secure-web-app/
├── src/
│   ├── server.js               # Main application
│   ├── controllers/            # Request handlers
│   ├── middleware/             # Security & validation
│   ├── models/                 # Database layer
│   ├── routes/                 # API endpoints
│   └── utils/                  # Helper functions
├── public/
│   ├── index.html              # Web interface
│   ├── styles.css              # Styling
│   └── script.js               # Client logic
├── data/                       # Database (created automatically)
├── package.json                # Dependencies
├── .env                        # Configuration
└── README.md                   # Full documentation
```

---

## Common Commands

### Start Development Server
```powershell
npm start
```

### Run with Auto-Reload (if nodemon installed)
```powershell
npm run dev
```

### Stop Server
```
Press Ctrl + C in terminal
```

### Install Specific Package
```powershell
npm install package-name
```

### Update All Dependencies
```powershell
npm update
```

### Check for Security Issues
```powershell
npm audit
```

---

## API Endpoints

### Public Endpoints

#### Register User
```
POST http://localhost:3000/api/auth/register
Body: {
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "first_name": "John",
  "last_name": "Doe"
}
```

#### Login User
```
POST http://localhost:3000/api/auth/login
Body: {
  "username": "john_doe",
  "password": "SecurePass123!"
}
```

### Protected Endpoints (Requires Login)

#### Get Profile
```
GET http://localhost:3000/api/auth/profile
```

#### Logout
```
POST http://localhost:3000/api/auth/logout
```

#### Dashboard
```
GET http://localhost:3000/api/dashboard
```

---

## Testing Scenarios

### Scenario 1: Registration
1. Click "Register"
2. Enter all required fields
3. Password must meet requirements
4. Click "Create Account"
5. Success message appears
6. Navigate to Login

### Scenario 2: Login
1. Click "Login"
2. Enter username and password
3. Click "Login"
4. Redirected to Dashboard
5. User information displayed

### Scenario 3: Failed Login (Account Lockout)
1. Click "Login"
2. Enter correct username
3. Enter WRONG password 5 times
4. Account gets locked for 30 minutes
5. Message: "Account is temporarily locked"

### Scenario 4: Logout
1. On Dashboard, click "Logout"
2. Confirm logout
3. Redirected to Home
4. Session destroyed

### Scenario 5: Password Requirements
1. Click "Register"
2. Try password: "weak" → Error: Min 8 chars
3. Try password: "WeakPass" → Error: No number
4. Try password: "Weak123" → Error: No special char
5. Try password: "Weak123!" → Success ✓

---

## Troubleshooting

### Issue: Port 3000 Already in Use
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solution**: Change PORT in `.env`
```
PORT=3001
```

Then restart with `npm start`

### Issue: Module Not Found
```
Error: Cannot find module 'express'
```

**Solution**: Install dependencies again
```powershell
npm install
```

### Issue: Database Lock
```
Error: database is locked
```

**Solution**: Delete corrupted database
```powershell
rm data/users.db
npm start
```

### Issue: Cannot Connect to Localhost
**Solution**: Verify server is running
```powershell
# You should see:
Server running on: http://localhost:3000
```

If not showing, ensure you ran `npm start`

### Issue: Session Not Persisting
**Solution**: 
1. Check browser allows cookies
2. Clear browser cache and cookies
3. Logout and login again

### Issue: JavaScript Errors in Browser Console
**Solution**:
1. Press F12 to open Developer Tools
2. Check Console tab for errors
3. Verify server is running
4. Check network requests in Network tab

---

## Development Tips

### Enable Live Reload
Install nodemon globally:
```powershell
npm install -g nodemon
```

Then run:
```powershell
npm run dev
```

Server automatically restarts on file changes.

### Check Database
View users created:
```powershell
# Using npm script or GUI SQLite viewer
sqlite3 data/users.db
.tables
SELECT * FROM users;
```

### View Audit Logs
```powershell
sqlite3 data/users.db
SELECT * FROM audit_logs;
```

### Debug Mode
Enable detailed logging by modifying server.js:
```javascript
console.log('Debug info:', object);
```

### Test API with cURL
```powershell
# Register
curl -X POST http://localhost:3000/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "TestPass123!",
    "first_name": "Test",
    "last_name": "User"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login `
  -H "Content-Type: application/json" `
  -c cookies.txt `
  -d '{
    "username": "testuser",
    "password": "TestPass123!"
  }'

# Access Protected Route
curl http://localhost:3000/api/auth/profile `
  -b cookies.txt
```

---

## Next Steps

### For Learning
1. Read [README.md](README.md) for full documentation
2. Review [SECURITY_DESIGN.md](SECURITY_DESIGN.md) for architecture
3. Examine source code in `src/` folder
4. Understand each security layer

### For Customization
1. Add more user fields in database.js
2. Create new API endpoints in routes/
3. Add password reset functionality
4. Implement two-factor authentication
5. Add user profile Update capability

### For Production
1. Change SESSION_SECRET to random value
2. Enable HTTPS (self-signed or Let's Encrypt)
3. Use external database (PostgreSQL)
4. Set up Redis for session storage
5. Deploy to production server
6. Configure monitoring and alerts
7. Regular security audits
8. Daily backups

---

## Security Reminders

⚠️ **Before Production:**
- [ ] Change SESSION_SECRET in `.env`
- [ ] Enable HTTPS/SSL
- [ ] Use strong passwords
- [ ] Secure your database
- [ ] Regular backups
- [ ] Monitor audit logs
- [ ] Update dependencies
- [ ] Enable logging
- [ ] Run security audit
- [ ] Test all features

---

## Getting Help

### Check Logs
```powershell
# Server logs show in your terminal where npm start is running
# It will display errors and security events
```

### Test Password Strength
Use the registration page to validate password requirements in real-time.

### Review Documentation
- Installation issues → See [README.md](README.md#installation--setup)
- Security questions → See [SECURITY_DESIGN.md](SECURITY_DESIGN.md)
- API usage → See [README.md](README.md#api-documentation)

---

## Success Checklist

After following this guide, you should have:

- [ ] Node.js installed and verified
- [ ] Project dependencies installed
- [ ] Server running on port 3000
- [ ] Web interface accessible in browser
- [ ] Test account created successfully
- [ ] Login/Logout working
- [ ] Security features visible and working
- [ ] No errors in server logs
- [ ] Database created (data/users.db)

**Congratulations!** Your secure web application is ready to use! 🎉

---

## Questions?

Refer to the comprehensive documentation:
- Full features → [README.md](README.md)
- Security details → [SECURITY_DESIGN.md](SECURITY_DESIGN.md)
- Source code → [src/](src/) folder
- Configuration → [.env](.env)

