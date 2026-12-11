const panda = document.getElementById('panda');
const triggers = document.querySelectorAll('.password-trigger');
const signupForm = document.getElementById('signup-form');
const alertBox = document.getElementById('alert-box');


triggers.forEach(input => {
  input.addEventListener('focus', () => panda.classList.add('look-away'));
  input.addEventListener('blur', () => panda.classList.remove('look-away'));
});

function showAlert(message, type) {
  alertBox.textContent = message;
  alertBox.className = `alert ${type}`;
}

if (signupForm) {
  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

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

    showAlert('Validation passed! Ready for API integration.', 'success');
  });
}