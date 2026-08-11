/**
 * TASKFLOW MAIN APPLICATION CORE UTILITIES & AUTH GUARDS (app.js)
 */

const STORAGE_USERS = 'taskflow_users';
const STORAGE_CURRENT_USER = 'taskflow_currentUser';
const STORAGE_TASKS = 'taskflow_tasks';
const STORAGE_THEME = 'taskflow_theme';

// Initialize Core App state & Theme on DOM load
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    setupGlobalUI();
});

/* ==========================================
   AUTHENTICATION SESSION HELPERS
   ========================================== */
function getUsers() {
    try {
        const stored = localStorage.getItem(STORAGE_USERS);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        return [];
    }
}

function saveUsers(users) {
    localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
}

function getCurrentUser() {
    try {
        const stored = localStorage.getItem(STORAGE_CURRENT_USER);
        return stored ? JSON.parse(stored) : null;
    } catch (e) {
        return null;
    }
}

function setCurrentUser(user) {
    if (user) {
        localStorage.setItem(STORAGE_CURRENT_USER, JSON.stringify(user));
    } else {
        localStorage.removeItem(STORAGE_CURRENT_USER);
    }
}

function logoutUser() {
    localStorage.removeItem(STORAGE_CURRENT_USER);
    window.location.href = 'login.html';
}

/**
 * Auth Guard for protected pages (Dashboard, Tasks, Create, Edit, Profile, Settings)
 */
function requireAuth() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
    }
    return user;
}

/**
 * Auth Guard for guest pages (Login, Register)
 */
function requireGuest() {
    const user = getCurrentUser();
    if (user) {
        window.location.href = 'dashboard.html';
    }
}

/* ==========================================
   TASK STORAGE HELPERS (Scoped by User)
   ========================================== */
function getTasks() {
    const user = getCurrentUser();
    if (!user) return [];
    try {
        const allTasks = JSON.parse(localStorage.getItem(STORAGE_TASKS) || '[]');
        return allTasks.filter(task => task.userId === user.id);
    } catch (e) {
        return [];
    }
}

function saveTasks(userTasks) {
    const user = getCurrentUser();
    if (!user) return;
    try {
        const allTasks = JSON.parse(localStorage.getItem(STORAGE_TASKS) || '[]');
        // Filter out existing tasks belonging to this user
        const otherUserTasks = allTasks.filter(task => task.userId !== user.id);
        // Combine with updated user tasks
        const updatedAll = [...otherUserTasks, ...userTasks];
        localStorage.setItem(STORAGE_TASKS, JSON.stringify(updatedAll));
    } catch (e) {
        console.error('Error saving tasks:', e);
    }
}

/* ==========================================
   THEME MANAGEMENT
   ========================================== */
function initTheme() {
    const savedTheme = localStorage.getItem(STORAGE_THEME) || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeToggleIcons(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem(STORAGE_THEME, newTheme);
    updateThemeToggleIcons(newTheme);
}

function updateThemeToggleIcons(theme) {
    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
        btn.innerHTML = theme === 'dark' ? '☀️' : '🌙';
        btn.setAttribute('title', theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode');
    }
}

/* ==========================================
   GLOBAL UI SETUP & NAV BARS
   ========================================== */
function setupGlobalUI() {
    // Topbar theme toggle button
    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
        themeBtn.addEventListener('click', toggleTheme);
    }

    // Populate user topbar / sidebar badge if logged in
    const currentUser = getCurrentUser();
    if (currentUser) {
        const userNameNodes = document.querySelectorAll('.user-name');
        const userEmailNodes = document.querySelectorAll('.user-email');
        const avatarNodes = document.querySelectorAll('.avatar');

        userNameNodes.forEach(node => node.textContent = currentUser.name);
        userEmailNodes.forEach(node => node.textContent = currentUser.email);
        avatarNodes.forEach(node => {
            const initials = currentUser.name ? currentUser.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U';
            node.textContent = initials;
        });
    }

    // Set Active State on Sidebar Links
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        const href = item.getAttribute('href');
        if (href === currentPath) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Sidebar Mobile Drawer Toggle
    const menuToggleBtn = document.getElementById('menuToggleBtn');
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');

    if (menuToggleBtn && sidebar) {
        menuToggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('open');
            if (sidebarOverlay) sidebarOverlay.classList.toggle('active');
        });
    }

    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', () => {
            sidebar.classList.remove('open');
            sidebarOverlay.classList.remove('active');
        });
    }

    // Logout button listeners
    const logoutBtns = document.querySelectorAll('.logout-btn');
    logoutBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            logoutUser();
        });
    });
}
