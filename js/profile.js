/**
 * TASKFLOW PROFILE LOGIC (profile.js)
 * Displays user profile metrics and handles profile information update.
 */

document.addEventListener('DOMContentLoaded', () => {
    const user = requireAuth();
    if (!user) return;

    renderProfile(user);

    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileUpdate);
    }
});

function renderProfile(user) {
    const nameEl = document.getElementById('profileNameDisplay');
    const emailEl = document.getElementById('profileEmailDisplay');
    const joinDateEl = document.getElementById('profileJoinDate');
    const avatarEl = document.getElementById('profileAvatar');

    if (nameEl) nameEl.textContent = user.name;
    if (emailEl) emailEl.textContent = user.email;
    if (joinDateEl) joinDateEl.textContent = `Member since ${user.createdAt || 'August 2026'}`;
    
    if (avatarEl) {
        const initials = user.name ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U';
        avatarEl.textContent = initials;
    }

    // Populate edit form fields
    const nameInput = document.getElementById('editProfileName');
    const emailInput = document.getElementById('editProfileEmail');

    if (nameInput) nameInput.value = user.name;
    if (emailInput) emailInput.value = user.email;

    // Render task stats overview in profile
    const tasks = getTasks();
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    const totalEl = document.getElementById('profileTotalTasks');
    const completedEl = document.getElementById('profileCompletedTasks');
    const pendingEl = document.getElementById('profilePendingTasks');

    if (totalEl) totalEl.textContent = total;
    if (completedEl) completedEl.textContent = completed;
    if (pendingEl) pendingEl.textContent = pending;
}

function handleProfileUpdate(e) {
    e.preventDefault();

    const nameInput = document.getElementById('editProfileName');
    const emailInput = document.getElementById('editProfileEmail');
    const successMsg = document.getElementById('profileSuccessMsg');

    const newName = nameInput.value.trim();
    const newEmail = emailInput.value.trim().toLowerCase();

    if (!newName || !newEmail) {
        alert('Please enter a valid name and email address.');
        return;
    }

    const currentUser = getCurrentUser();
    let users = getUsers();

    // Update user entry in users array
    const userIdx = users.findIndex(u => u.id === currentUser.id);
    if (userIdx !== -1) {
        users[userIdx].name = newName;
        users[userIdx].email = newEmail;
        saveUsers(users);

        // Update current session
        currentUser.name = newName;
        currentUser.email = newEmail;
        setCurrentUser(currentUser);

        // Re-render UI
        renderProfile(currentUser);
        setupGlobalUI();

        if (successMsg) {
            successMsg.textContent = 'Profile updated successfully!';
            successMsg.style.display = 'block';
            setTimeout(() => {
                successMsg.style.display = 'none';
            }, 3000);
        }
    }
}
