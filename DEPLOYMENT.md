# 🌐 Deployment Guide

Complete guide for deploying the Secure Web Application to production environments.

---

## Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Setup](#environment-setup)
3. [Cloud Deployment Options](#cloud-deployment-options)
4. [Docker Deployment](#docker-deployment)
5. [Security Hardening](#security-hardening)
6. [Performance Optimization](#performance-optimization)
7. [Monitoring & Logging](#monitoring--logging)
8. [Backup & Recovery](#backup--recovery)

---

## Pre-Deployment Checklist

### Security Tasks
- [ ] Generate new SESSION_SECRET (strong random string)
- [ ] Update all default passwords and secrets
- [ ] Enable HTTPS/SSL certificates
- [ ] Configure firewall rules
- [ ] Set NODE_ENV=production
- [ ] Update BCRYPT_ROUNDS to 12-14
- [ ] Set up database encryption
- [ ] Enable logging to persistent storage
- [ ] Configure backup automation
- [ ] Set up monitoring and alerts

### Code Tasks
- [ ] Run `npm audit` and fix vulnerabilities
- [ ] Run security scanning tools
- [ ] Test all authentication flows
- [ ] Verify all error messages are generic
- [ ] Check no sensitive data in logs
- [ ] Update all environment variables
- [ ] Review security headers
- [ ] Test HTTPS enforcement
- [ ] Verify database backups
- [ ] Test recovery procedures

### Infrastructure Tasks
- [ ] Set up production database
- [ ] Configure redis for sessions
- [ ] Set up CDN (optional)
- [ ] Configure load balancer
- [ ] Set up WAF (Web Application Firewall)
- [ ] Configure DDoS protection
- [ ] Set up monitoring stack
- [ ] Configure log aggregation
- [ ] Set up alerting system
- [ ] Plan disaster recovery

---

## Environment Setup

### Production .env File

```env
# Server
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# HTTPS
HTTPS_ENABLED=true
SSL_CERT=/etc/ssl/certs/server.crt
SSL_KEY=/etc/ssl/private/server.key

# Session
SESSION_SECRET=your_very_long_random_secret_key_minimum_32_bytes_here
SESSION_REDIS_URL=redis://username:password@localhost:6379

# Database
DATABASE_TYPE=postgresql
DATABASE_URL=postgresql://user:password@host:5432/database
DATABASE_BACKUP_ENABLED=true
DATABASE_BACKUP_PATH=/backups/database

# Security
BCRYPT_ROUNDS=12
MAX_FAILED_ATTEMPTS=5
LOCKOUT_DURATION=1800000

# Logging
LOG_LEVEL=info
LOG_FORMAT=json
LOG_PATH=/var/log/app/

# Monitoring
SENTRY_DSN=your_sentry_dsn_here
NEW_RELIC_KEY=your_newrelic_key_here

# Email (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@example.com
SMTP_PASSWORD=your_app_password

# CORS
ALLOWED_ORIGINS=https://example.com,https://www.example.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Generate Strong Session Secret

```powershell
# Windows PowerShell
[System.Convert]::ToBase64String((1..32 | ForEach {Get-Random -Min 0 -Max 256}))

# Linux/Mac bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Cloud Deployment Options

### Option 1: Heroku Deployment

**Step 1: Install Heroku CLI**
```bash
# Download and install from https://devcenter.heroku.com/articles/heroku-cli
heroku --version
```

**Step 2: Login and Create App**
```bash
heroku login
heroku create your-app-name
```

**Step 3: Set Environment Variables**
```bash
heroku config:set NODE_ENV=production
heroku config:set SESSION_SECRET=your_random_secret
heroku config:set DATABASE_URL=postgresql://...
```

**Step 4: Deploy**
```bash
git push heroku main
heroku logs --tail
```

**Step 5: Enable HTTPS**
```bash
heroku certs:auto:enable
```

### Option 2: AWS EC2 Deployment

**Step 1: Launch EC2 Instance**
- AMI: Ubuntu 20.04 LTS
- Instance Type: t3.micro (free tier) or t3.small
- Security Group: Allow 80, 443, 22 (SSH), 3000 (app port)
- Storage: 30GB (default)

**Step 2: Connect via SSH**
```bash
ssh -i your-key.pem ubuntu@your-instance-ip
```

**Step 3: Install Dependencies**
```bash
sudo apt-get update
sudo apt-get install -y nodejs npm nginx certbot python3-certbot-nginx
```

**Step 4: Clone & Setup Application**
```bash
git clone https://github.com/yourusername/secure-web-app.git
cd secure-web-app
npm install
```

**Step 5: Configure Nginx Reverse Proxy**

Create `/etc/nginx/sites-available/default`:
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Serve static files
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        root /home/ubuntu/secure-web-app/public;
        expires 1d;
    }
}
```

**Step 6: Set Up SSL Certificate**
```bash
sudo certbot certonly --nginx -d yourdomain.com
```

**Step 7: Run Application with PM2**
```bash
npm install -g pm2
pm2 start src/server.js --name "secure-app"
pm2 startup
pm2 save
```

**Step 8: Enable Nginx**
```bash
sudo systemctl restart nginx
```

### Option 3: Docker Deployment

See [Docker Deployment](#docker-deployment) section below.

---

## Docker Deployment

### Step 1: Create Dockerfile

```dockerfile
FROM node:16-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application
COPY . .

# Create data directory
RUN mkdir -p data

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/api/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start application
CMD ["node", "src/server.js"]
```

### Step 2: Create docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      SESSION_SECRET: ${SESSION_SECRET}
      DATABASE_URL: postgresql://user:password@db:5432/app
      LOG_LEVEL: info
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped
    networks:
      - app-network
    volumes:
      - ./logs:/app/logs

  db:
    image: postgres:13-alpine
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
      POSTGRES_DB: app
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U user"]
      interval: 10s
      timeout: 5s
      retries: 5
    restart: unless-stopped
    networks:
      - app-network

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    restart: unless-stopped
    networks:
      - app-network

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
      - ./logs:/var/log/nginx
    depends_on:
      - app
    restart: unless-stopped
    networks:
      - app-network

volumes:
  postgres_data:

networks:
  app-network:
    driver: bridge
```

### Step 3: Build and Run

```bash
# Build image
docker build -t secure-app:1.0 .

# Run container
docker-compose up -d

# View logs
docker-compose logs -f

# Stop containers
docker-compose down
```

---

## Security Hardening

### 1. HTTPS/SSL Configuration

```javascript
// In server.js
const fs = require('fs');
const https = require('https');

if (process.env.HTTPS_ENABLED) {
  const options = {
    key: fs.readFileSync(process.env.SSL_KEY),
    cert: fs.readFileSync(process.env.SSL_CERT)
  };
  https.createServer(options, app).listen(PORT, () => {
    console.log(`HTTPS server running on port ${PORT}`);
  });
}
```

### 2. Rate Limiting Implementation

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000,
  max: process.env.RATE_LIMIT_MAX_REQUESTS || 100,
  message: 'Too many requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);
```

### 3. Helmet Configuration Enhancement

```javascript
app.use(helmet({
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    }
  }
}));
```

### 4. Database Encryption

```javascript
// PostgreSQL with SSL
DATABASE_URL=postgresql://user:password@host:5432/app?sslmode=require

// Connection pooling
const pool = new Pool({
  ssl: {
    rejectUnauthorized: false
  }
});
```

---

## Performance Optimization

### 1. Caching Strategy

```javascript
// Redis caching
const redis = require('redis');
const client = redis.createClient(process.env.SESSION_REDIS_URL);

// Cache user profiles
app.get('/api/auth/profile', async (req, res) => {
  const cacheKey = `user:${req.session.userId}`;
  const cached = await client.get(cacheKey);
  
  if (cached) {
    return res.json(JSON.parse(cached));
  }
  
  // Get from DB, cache result
  const user = await db.getUserById(req.session.userId);
  await client.setEx(cacheKey, 3600, JSON.stringify(user));
  res.json(user);
});
```

### 2. Database Indexing

```sql
-- Create indexes for frequently queried fields
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
```

### 3. Connection Pooling

```javascript
const Pool = require('pg').Pool;

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  max: 20,           // Max connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

### 4. CDN Setup (CloudFlare)

1. Change DNS to CloudFlare nameservers
2. Enable caching for static assets
3. Enable security features (DDoS protection, WAF)
4. Configure rate limiting rules

---

## Monitoring & Logging

### 1. Application Monitoring

```javascript
const Sentry = require("@sentry/node");

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});

app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.errorHandler());
```

### 2. Structured Logging

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

logger.info('User login', {
  userId: user.id,
  timestamp: new Date(),
  ip: req.ip
});
```

### 3. Key Metrics to Monitor

```
- Response time (p50, p95, p99)
- Error rate (errors per minute)
- Failed login attempts
- Account lockouts
- Database query performance
- Memory usage
- CPU usage
- Disk space
- Network traffic
```

### 4. Alerting Rules

```
IF error_rate > 5% FOR 5 minutes
  THEN send alert to ops team

IF failed_logins > 50 per minute FROM same IP
  THEN block IP temporarily

IF database_response_time > 1000ms
  THEN notify database team

IF disk_usage > 90%
  THEN alert ops team
```

---

## Backup & Recovery

### 1. Database Backup

**Daily automated backup:**
```bash
#!/bin/bash
# backup.sh
BACKUP_DIR="/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# PostgreSQL backup
pg_dump -U user -h localhost app > $BACKUP_DIR/app_$TIMESTAMP.sql

# Compress
gzip $BACKUP_DIR/app_$TIMESTAMP.sql

# Upload to S3
aws s3 cp $BACKUP_DIR/app_$TIMESTAMP.sql.gz s3://backups/database/

# Keep only last 30 days
find $BACKUP_DIR -name "app_*.sql.gz" -mtime +30 -delete
```

**Schedule with cron:**
```bash
# Daily at 2 AM
0 2 * * * /path/to/backup.sh
```

### 2. Recovery Procedure

```bash
# List available backups
ls -la /backups/

# Restore database
gunzip /backups/app_20260224_020000.sql.gz
psql -U user -h localhost app < /backups/app_20260224_020000.sql

# Verify restore
psql -U user -h localhost app -c "SELECT COUNT(*) FROM users;"
```

### 3. Testing Backups

```bash
# Monthly backup test
aws s3 sync s3://backups/database/ /tmp/restore_test/
gunzip /tmp/restore_test/latest_backup.sql.gz
# Restore to test database
# Run smoke tests
```

---

## Production Checklist (Final)

### Before Going Live
- [ ] All dependencies updated
- [ ] Security audit passed
- [ ] Load testing completed
- [ ] Backup procedures tested
- [ ] Monitoring configured
- [ ] Alert rules set
- [ ] HTTPS enabled
- [ ] CORS configured
- [ ] Rate limiting active
- [ ] Logging configured
- [ ] Database optimized
- [ ] SSL certificate valid
- [ ] DNS configured
- [ ] CDN configured
- [ ] Firewall rules set
- [ ] Documentation updated
- [ ] Team trained
- [ ] Incident response plan ready

---

## Rollback Procedure

```bash
# In case of critical issues:

1. Switch traffic to previous version
   # Update load balancer/DNS

2. Check logs for errors
   # Review Sentry/ELK logs

3. Restore from backup if needed
   # Use backup/recovery procedures

4. Run smoke tests
   # Verify application health

5. Gradually increase traffic
   # Monitor for issues

6. Post-incident review
   # Document what went wrong
   # Implement preventive measures
```

---

## Conclusion

Following this guide ensures a secure, scalable, and maintainable production deployment of the Secure Web Application.

**Remember**: Security is a continuous process, not a one-time event!

