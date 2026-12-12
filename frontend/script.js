const API_BASE_URL = 'http://localhost:5000/api';

const panda = document.getElementById('panda');
const triggers = document.querySelectorAll('.password-trigger');
const signupForm = document.getElementById('signup-form');
const loginForm = document.getElementById('login-form');
const alertBox = document.getElementById('alert-box');

// Panda covers eyes when typing passwords
triggers.forEach(input => {
  input.addEventListener('focus', () => panda.classList.add('look-away'));
  input.addEventListener('blur', () => panda.classList.remove('look-away'));
});

function showAlert(message, type) {
  if (!alertBox) return;
  alertBox.textContent = message;
  alertBox.className = `alert ${type}`;
}

// Handle Client Registration (Signup)
if (signupForm) {
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const submitBtn = document.getElementById('submit-btn');

    if (!fullName || !email || !phone || !password || !confirmPassword) {
      return showAlert('Please fill in all fields.', 'error');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return showAlert('Please enter a valid email address.', 'error');
    }

    if (password.length < 6) {
      return showAlert('Password must be at least 6 characters long.', 'error');
    }

    if (password !== confirmPassword) {
      return showAlert('Passwords do not match!', 'error');
    }

    try {
      submitBtn.disabled = true;
      submitBtn.textContent = 'CREATING ACCOUNT...';

      const res = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, phone, password })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      showAlert('Account created! Redirecting to dashboard...', 'success');

      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 1000);
    } catch (error) {
      showAlert(error.message, 'error');
      submitBtn.disabled = false;
      submitBtn.textContent = 'SIGN UP';
    }
  });
}

// Handle Client & Admin Login
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const loginBtn = document.getElementById('login-btn');

    if (!email || !password) {
      return showAlert('Please enter both email and password.', 'error');
    }

    try {
      loginBtn.disabled = true;
      loginBtn.textContent = 'LOGGING IN...';

      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Login failed');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      showAlert('Login successful! Redirecting...', 'success');

      setTimeout(() => {
        window.location.href = data.user.role === 'admin' ? 'admin.html' : 'dashboard.html';
      }, 900);
    } catch (error) {
      showAlert(error.message, 'error');
      loginBtn.disabled = false;
      loginBtn.textContent = 'LOGIN';
    }
  });
}