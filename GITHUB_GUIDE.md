# 📺 GitHub Setup & Repository Guide

Complete guide for setting up and managing the Secure Web Application repository on GitHub.

---

## Table of Contents

1. [Initial GitHub Setup](#initial-github-setup)
2. [Repository Structure](#repository-structure)
3. [Git Workflow](#git-workflow)
4. [Branch Strategy](#branch-strategy)
5. [Contributing Guidelines](#contributing-guidelines)
6. [Release & Tagging](#release--tagging)
7. [Security & Secrets](#security--secrets)

---

## Initial GitHub Setup

### Step 1: Create GitHub Account

If you don't have a GitHub account:
1. Go to https://github.com
2. Click "Sign up"
3. Follow the registration process
4. Verify your email

### Step 2: Create Repository

1. Click "+" → New repository
2. Name: `secure-web-app`
3. Description: "Enterprise-grade secure web application with authentication, authorization, and threat hardening"
4. Visibility: Public (for portfolio) or Private (for production)
5. Initialize with README: No (we have one)
6. Create repository

### Step 3: Clone Repository Locally

```powershell
cd "c:\Users\ADMIN\INTERN 1"
git clone https://github.com/YOUR_USERNAME/secure-web-app.git
cd secure-web-app
```

### Step 4: Push Existing Code

```powershell
git init
git add .
git commit -m "Initial commit: Secure web application with authentication"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/secure-web-app.git
git push -u origin main
```

---

## Repository Structure

### Directory Layout for GitHub

```
secure-web-app/
├── .github/
│   ├── workflows/
│   │   ├── test.yml              # Automated testing
│   │   ├── security-scan.yml     # Security scanning
│   │   └── deploy.yml            # Deployment pipeline
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   └── pull_request_template.md
├── src/                          # Source code
│   ├── server.js
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   └── utils/
├── public/                       # Frontend
│   ├── index.html
│   ├── styles.css
│   └── script.js
├── config/                       # Configuration
├── data/                         # Database (.gitignore'd)
├── tests/                        # Test files (to add)
├── docs/                         # Additional documentation
├── .gitignore
├── .env.example                  # Template for .env
├── .eslintrc.json               # Linting rules
├── package.json
├── package-lock.json
├── README.md                     # Main documentation
├── QUICKSTART.md                # Getting started
├── SECURITY_DESIGN.md           # Security details
├── API_TESTING.md               # API documentation
├── DEPLOYMENT.md                # Deployment guide
└── LICENSE                      # MIT or your choice
```

---

## Git Workflow

### Daily Development

```powershell
# Start work on new feature
git checkout -b feature/auth-improvements

# Make changes and commit
git add .
git commit -m "Add password reset functionality"

# Push to remote
git push origin feature/auth-improvements

# Create Pull Request on GitHub
# Wait for review and tests to pass
# Merge to main
```

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Code style (formatting)
- `refactor`: Code restructuring
- `perf`: Performance improvement
- `security`: Security fix
- `test`: Adding tests

**Examples:**
```
feat(auth): Add two-factor authentication
fix(security): Prevent XSS in username field
docs: Update API documentation
security: Patch bcryptjs vulnerability
```

### Push & Pull

```powershell
# Pull latest changes
git pull origin main

# Create feature branch
git checkout -b feature/new-feature

# Make changes
# ...

# Stage changes
git add src/controllers/authController.js

# Commit
git commit -m "feat(auth): Implement new feature"

# Push
git push origin feature/new-feature

# Create PR on GitHub
```

---

## Branch Strategy

### Main Branches

**main** - Production-ready code
```
- Only receives PRs from release/develop
- Tagged with versions
- Protected branch (require PR review)
```

**develop** - Integration branch
```
- Feature branches merge here first
- Used for testing
- Allows quick feature PR exploration
```

### Feature Branches

Branch off `develop` for each feature:
```
feature/authentication
feature/password-reset
feature/two-factor-auth
feature/user-profile
```

### Bug Fix Branches

Branch off `main` for hotfixes:
```
hotfix/security-vulnerability-123
hotfix/session-timeout-bug
```

### Release Branches

Prepare for production release:
```
release/1.1.0
release/1.2.0
```

### Branch Protection Rules

1. Go to Settings → Branches
2. Add rule for `main`:
   - Require pull request reviews (1+)
   - Require status checks to pass
   - Require branches up to date
   - Dismiss stale reviews
   - Require code owner reviews

```yaml
Main branch protection:
- Require reviews: 1
- Require CI checks: pass
- Require up-to-date: true
- Auto-dismiss: true
```

---

## Contributing Guidelines

### For Contributors

Create `/CONTRIBUTING.md`:

```markdown
# Contributing to Secure Web Application

## Code of Conduct
Be respectful, inclusive, and constructive.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/secure-web-app.git`
3. Create feature branch: `git checkout -b feature/your-feature`
4. Make changes
5. Test thoroughly
6. Push to your fork
7. Create Pull Request

## Development Setup

```bash
npm install
npm start
```

## Code Standards

- Use JavaScript standard formatting
- Write clear commit messages
- Add comments for complex logic
- Test your changes
- Update documentation

## Testing

All PRs must pass:
- Unit tests
- Security scans
- Linting
- Code coverage

## Reporting Issues

Use Issue templates:
- Bug report: For bugs
- Feature request: For new features
- Security issue: For vulnerabilities (private)

## License

By contributing, you agree your code will be under the same license.
```

### Pull Request Template

Create `.github/pull_request_template.md`:

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation

## Testing
- [ ] Unit tests added/updated
- [ ] Manual testing completed
- [ ] All tests passing

## Security
- [ ] No hardcoded secrets
- [ ] Input validation included
- [ ] No SQL injection vulnerabilities
- [ ] XSS protection verified

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex logic
- [ ] Documentation updated
- [ ] Tests passing locally

## Related Issues
Fixes #(issue number)
```

### Issue Templates

**Bug Report** (`.github/ISSUE_TEMPLATE/bug_report.md`):
```markdown
**Describe the bug**
Clear description of the bug.

**To Reproduce**
Steps to reproduce the behavior.

**Expected behavior**
What should happen.

**Actual behavior**
What actually happens.

**Environment**
- OS: [Windows/Mac/Linux]
- Node version: [e.g., 16.0.0]
- npm version: [e.g., 8.0.0]

**Additional context**
Any other relevant information.
```

**Feature Request** (`.github/ISSUE_TEMPLATE/feature_request.md`):
```markdown
**Is your feature request related to a problem?**
Problem description.

**Describe the solution you'd like**
Proposed solution.

**Describe alternatives you've considered**
Other approaches considered.

**Additional context**
Any other relevant information.
```

---

## Release & Tagging

### Semantic Versioning

Format: `MAJOR.MINOR.PATCH`

- **MAJOR**: Breaking changes
- **MINOR**: New features (backward compatible)
- **PATCH**: Bug fixes

Example: `v1.2.3`

### Creating a Release

**Step 1: Prepare Release Branch**
```powershell
git checkout -b release/1.1.0
```

**Step 2: Update Version**
```json
// package.json
{
  "version": "1.1.0"
}
```

**Step 3: Update CHANGELOG**
```markdown
## [1.1.0] - 2026-02-24

### Added
- Two-factor authentication support

### Fixed
- Session timeout edge case

### Security
- Updated bcryptjs to latest version
```

**Step 4: Commit & Tag**
```powershell
git add .
git commit -m "chore: Release version 1.1.0"
git tag -a v1.1.0 -m "Release 1.1.0"
git push origin main
git push origin v1.1.0
```

**Step 5: Create Release on GitHub**
1. Go to Releases
2. Click "Create a new release"
3. Select tag `v1.1.0`
4. Add description and download links
5. Publish release

---

## Security & Secrets

### 1. Environment Variables

Never commit `.env` - use `.env.example`:

```env
# .env.example (commit this)
NODE_ENV=development
PORT=3000
SESSION_SECRET=your_secret_here
DATABASE_PATH=./data/users.db
BCRYPT_ROUNDS=10
```

### 2. GitHub Secrets

1. Go to Settings → Secrets → Actions
2. Add secrets for CI/CD:
   - `SESSION_SECRET`
   - `DATABASE_URL`
   - `DEPLOY_KEY`
   - `SENTRY_DSN`

Use in workflows:
```yaml
- name: Deploy
  env:
    SESSION_SECRET: ${{ secrets.SESSION_SECRET }}
  run: npm start
```

### 3. Branch Protection

Prevent accidental pushes:
```
Settings → Branches → Add Rule (main):
- Require reviews before merge
- Require status checks
- Require up-to-date branches
```

### 4. Dependabot Security Alerts

Enable automatic vulnerability alerts:
1. Settings → Code security and analysis
2. Enable "Dependabot alerts"
3. Enable "Dependabot security updates"
4. Receive alerts for dependencies

---

## GitHub Actions (CI/CD)

### Test Workflow

Create `.github/workflows/test.yml`:

```yaml
name: Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    strategy:
      matrix:
        node-version: [14.x, 16.x, 18.x]
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Use Node.js ${{ matrix.node-version }}
      uses: actions/setup-node@v3
      with:
        node-version: ${{ matrix.node-version }}
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test
    
    - name: Upload coverage
      uses: codecov/codecov-action@v3
```

### Security Scan Workflow

Create `.github/workflows/security-scan.yml`:

```yaml
name: Security Scan

on:
  push:
    branches: [ main ]
  schedule:
    - cron: '0 2 * * 0'  # Weekly

jobs:
  security:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Run npm audit
      run: npm audit --audit-level=moderate
    
    - name: Run Snyk security scan
      uses: snyk/actions/node@master
      env:
        SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
```

---

## Repository Management

### README Requirements

✅ Sections include:
- Project description
- Key features
- Installation instructions
- Usage examples
- API documentation
- Security features
- Testing instructions
- Contributing guidelines
- License information

### Documentation

Organize in:
```
docs/
├── ARCHITECTURE.md
├── DATABASE_SCHEMA.md
├── SECURITY.md
├── DEPLOYMENT.md
└── API_V1.md
```

### Code Quality

Configure:
```
.eslintrc.json      # Linting rules
.prettierrc          # Code formatting
.gitignore          # What to exclude
package.json        # Scripts and dependencies
```

---

## Collaboration Features

### Code Review

Best practices:
1. Request review from 2+ reviewers
2. Address all comments
3. Keep PRs focused and small
4. Provide clear descriptions
5. Link related issues

### Discussions

For design decisions:
1. Use GitHub Discussions (if enabled)
2. Tag relevant team members
3. Archive important decisions
4. Link to relevant issues/PRs

### Issues & Labels

Create labels:
```
- bug (red)
- feature (blue)
- documentation (green)
- good-first-issue (yellow)
- security (dark red)
- help-wanted (cyan)
- wontfix (gray)
```

---

## Best Practices

### Do's ✅
- Write clear commit messages
- Create feature branches
- Submit small, focused PRs
- Include tests with changes
- Update documentation
- Review others' code
- Use issues to discuss
- Follow code standards
- Test before pushing

### Don'ts ❌
- Commit sensitive data
- Force push to main
- Large, unfocused PRs
- Ignore failing tests
- Merge without review
- Use vague commit messages
- Hardcode secrets
- Ignore issues/comments
- Break existing tests

---

## Useful Commands

```powershell
# Show status
git status

# View commit history
git log --oneline

# See what changed
git diff

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Undo changes to a file
git checkout -- filename

# Stash changes
git stash

# Apply stashed changes
git stash pop

# Clean up local branches
git branch -D feature/old-branch
```

---

## Conclusion

Following these GitHub guidelines ensures:
- Clean, organized repository
- Easy collaboration
- Clear history
- Professional appearance
- Smooth CI/CD pipeline

**Start contributing!** 🎉

