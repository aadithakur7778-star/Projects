/**
 * TASKFLOW AUTHENTICATION LOGIC (auth.js)
 * Handles registration and login validations & user object persistence.
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Registration Handler
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        requireGuest();
        registerForm.addEventListener('submit', handleRegisterSubmit);
    }

    // 2. Login Handler
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        requireGuest();
        loginForm.addEventListener('submit', handleLoginSubmit);
    }
});

/* ==========================================
   REGISTRATION LOGIC
   ========================================== */
function handleRegisterSubmit(e) {
    e.preventDefault();
    clearErrors();

    const fullNameInput = document.getElementById('fullName');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const termsInput = document.getElementById('terms');

    const fullName = fullNameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    const termsAccepted = termsInput ? termsInput.checked : true;

    let isValid = true;

    // Validate Name
    if (!fullName) {
        showError('fullNameError', 'Full name is required.');
        isValid = false;
    }

    // Validate Email
    if (!email) {
        showError('emailError', 'Email address is required.');
        isValid = false;
    } else if (!validateEmail(email)) {
        showError('emailError', 'Please enter a valid email address.');
        isValid = false;
    }

    // Validate Password
    if (!password) {
        showError('passwordError', 'Password is required.');
        isValid = false;
    } else if (password.length < 6) {
        showError('passwordError', 'Password must be at least 6 characters.');
        isValid = false;
    }

    // Validate Confirm Password
    if (password !== confirmPassword) {
        showError('confirmPasswordError', 'Passwords do not match.');
        isValid = false;
    }

    // Validate Terms
    if (termsInput && !termsAccepted) {
        showError('termsError', 'You must agree to the Terms & Conditions.');
        isValid = false;
    }

    if (!isValid) return;

    // Check if user already exists
    const users = getUsers();
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        showError('emailError', 'An account with this email already exists.');
        return;
    }

    // Create user object
    const newUser = {
        id: 'user_' + Date.now(),
        name: fullName,
        email: email,
        password: password, // Simulated simple local storage auth
        createdAt: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    };

    users.push(newUser);
    saveUsers(users);

    // Auto-login registered user and redirect to dashboard
    setCurrentUser(newUser);
    window.location.href = 'dashboard.html';
}

/* ==========================================
   LOGIN LOGIC
   ========================================== */
function handleLoginSubmit(e) {
    e.preventDefault();
    clearErrors();

    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    let isValid = true;

    if (!email) {
        showError('loginEmailError', 'Please enter your email.');
        isValid = false;
    }

    if (!password) {
        showError('loginPasswordError', 'Please enter your password.');
        isValid = false;
    }

    if (!isValid) return;

    // Verify credentials against LocalStorage
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        showError('loginPasswordError', 'Invalid email or password.');
        return;
    }

    // Set active session and redirect to dashboard
    setCurrentUser(user);
    window.location.href = 'dashboard.html';
}

/* ==========================================
   HELPERS & VALIDATORS
   ========================================== */
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function showError(elementId, message) {
    const errorEl = document.getElementById(elementId);
    if (errorEl) {
        errorEl.textContent = message;
    }
}

function clearErrors() {
    const errorTexts = document.querySelectorAll('.error-text');
    errorTexts.forEach(el => el.textContent = '');
}
