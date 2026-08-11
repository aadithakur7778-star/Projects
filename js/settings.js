/**
 * TASKFLOW SETTINGS LOGIC (settings.js)
 * Theme toggle, notification switches, clear all tasks modal, and logout.
 */

document.addEventListener('DOMContentLoaded', () => {
    requireAuth();

    // 1. Theme Radio / Switch
    const themeSelect = document.getElementById('themeSelect');
    if (themeSelect) {
        const currentTheme = localStorage.getItem('taskflow_theme') || 'light';
        themeSelect.value = currentTheme;

        themeSelect.addEventListener('change', (e) => {
            const selected = e.target.value;
            document.documentElement.setAttribute('data-theme', selected);
            localStorage.setItem('taskflow_theme', selected);
        });
    }

    // 2. Clear All Tasks Modal Trigger
    const clearAllBtn = document.getElementById('clearAllTasksBtn');
    const modalBackdrop = document.getElementById('confirmModal');
    const cancelModalBtn = document.getElementById('cancelModalBtn');
    const confirmClearBtn = document.getElementById('confirmClearBtn');

    if (clearAllBtn && modalBackdrop) {
        clearAllBtn.addEventListener('click', () => {
            modalBackdrop.classList.add('active');
        });
    }

    if (cancelModalBtn && modalBackdrop) {
        cancelModalBtn.addEventListener('click', () => {
            modalBackdrop.classList.remove('active');
        });
    }

    if (confirmClearBtn && modalBackdrop) {
        confirmClearBtn.addEventListener('click', () => {
            saveTasks([]); // Save empty array for current user
            modalBackdrop.classList.remove('active');
            alert('All tasks have been successfully cleared.');
        });
    }
});
