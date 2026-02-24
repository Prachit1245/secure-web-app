/**
 * Frontend JavaScript for Secure Web Application
 * Handles form submission, navigation, and API communication
 */

// API Base URL
const API_URL = 'http://localhost:3000/api';
const currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

/**
 * Initialize Application
 */
document.addEventListener('DOMContentLoaded', () => {
  // Check if user is already logged in
  if (currentUser) {
    updateUIForLoggedInUser();
    navigateTo('dashboard');
  } else {
    navigateTo('home');
  }
});

/**
 * Navigation Function
 */
function navigateTo(pageName) {
  // Hide all pages
  document.querySelectorAll('.page').forEach((page) => {
    page.classList.remove('active');
  });

  // Show selected page
  const page = document.getElementById(pageName);
  if (page) {
    page.classList.add('active');
  }

  // Update active nav link
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.classList.remove('active');
  });

  // Update nav links visibility
  updateNavigation();

  // Scroll to top
  window.scrollTo(0, 0);
}

/**
 * Update Navigation Based on Auth Status
 */
function updateNavigation() {
  const loginLink = document.getElementById('loginLink');
  const registerLink = document.getElementById('registerLink');
  const logoutLink = document.getElementById('logoutLink');

  if (currentUser) {
    loginLink.style.display = 'none';
    registerLink.style.display = 'none';
    logoutLink.style.display = 'block';
  } else {
    loginLink.style.display = 'block';
    registerLink.style.display = 'block';
    logoutLink.style.display = 'none';
  }
}

/**
 * Update UI for Logged In User
 */
function updateUIForLoggedInUser() {
  const userFullName = `${currentUser.first_name} ${currentUser.last_name}`;
  document.getElementById('userFullName').textContent = userFullName;
  document.getElementById('dashUsername').textContent = currentUser.username;
  document.getElementById('dashEmail').textContent = currentUser.email;

  // Format dates
  const createdAt = new Date(currentUser.created_at);
  document.getElementById('dashCreatedAt').textContent = createdAt.toLocaleDateString();

  const lastLogin = currentUser.last_login
    ? new Date(currentUser.last_login).toLocaleString()
    : 'Never';
  document.getElementById('dashLastLogin').textContent = lastLogin;

  updateNavigation();
}

/**
 * Show Message Alert
 */
function showMessage(elementId, message, type = 'success') {
  const alertElement = document.getElementById(elementId);
  if (alertElement) {
    alertElement.textContent = message;
    alertElement.className = `alert ${type}`;
    alertElement.style.display = 'block';

    // Auto-hide error messages after 5 seconds
    if (type === 'error') {
      setTimeout(() => {
        alertElement.style.display = 'none';
      }, 5000);
    }
  }
}

/**
 * Handle User Registration
 */
async function handleRegister(event) {
  event.preventDefault();

  const form = event.target;
  const formData = new FormData(form);
  const data = Object.fromEntries(formData);

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (result.success) {
      showMessage('registerMessage', 'Registration successful! Please log in.', 'success');
      form.reset();
      setTimeout(() => {
        navigateTo('login');
      }, 2000);
    } else {
      const errorMessage = result.errors
        ? result.errors.join(', ')
        : result.message;
      showMessage('registerMessage', errorMessage, 'error');
    }
  } catch (error) {
    console.error('Registration error:', error);
    showMessage('registerMessage', 'An error occurred. Please try again.', 'error');
  }
}

/**
 * Handle User Login
 */
async function handleLogin(event) {
  event.preventDefault();

  const form = event.target;
  const formData = new FormData(form);
  const data = Object.fromEntries(formData);

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (result.success) {
      // Store user in localStorage
      localStorage.setItem('currentUser', JSON.stringify(result.user));

      // Update global currentUser reference
      Object.assign(window, { currentUser: result.user });

      showMessage('loginMessage', 'Login successful!', 'success');
      form.reset();

      // Update UI and navigate to dashboard
      updateUIForLoggedInUser();
      setTimeout(() => {
        navigateTo('dashboard');
      }, 1000);
    } else {
      showMessage('loginMessage', result.message, 'error');
    }
  } catch (error) {
    console.error('Login error:', error);
    showMessage('loginMessage', 'An error occurred. Please try again.', 'error');
  }
}

/**
 * Handle User Logout
 */
async function logout() {
  if (!confirm('Are you sure you want to log out?')) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });

    const result = await response.json();

    if (result.success) {
      // Clear localStorage
      localStorage.removeItem('currentUser');

      // Update global currentUser
      window.currentUser = null;

      // Navigate to home
      navigateTo('home');
      updateNavigation();
    }
  } catch (error) {
    console.error('Logout error:', error);
    alert('An error occurred while logging out.');
  }
}

/**
 * Password Strength Validator
 */
function validatePasswordStrength(password) {
  const requirements = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };

  return requirements;
}

/**
 * Fetch User Profile
 */
async function fetchUserProfile() {
  try {
    const response = await fetch(`${API_URL}/auth/profile`, {
      method: 'GET',
      credentials: 'include',
    });

    const result = await response.json();

    if (result.success) {
      return result.user;
    } else {
      console.error('Failed to fetch profile:', result.message);
      return null;
    }
  } catch (error) {
    console.error('Profile fetch error:', error);
    return null;
  }
}
