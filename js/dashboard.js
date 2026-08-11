/**
 * TASKFLOW DASHBOARD LOGIC (dashboard.js)
 * Calculates task metrics, completion rate, recent tasks widget, and progress bar.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Require authentication for dashboard
    const currentUser = requireAuth();
    if (!currentUser) return;

    // Set greeting
    setGreetingHeader(currentUser.name);

    // Render Dashboard statistics and list
    renderDashboard();
});

function setGreetingHeader(name) {
    const greetingNode = document.getElementById('dashboardGreeting');
    if (!greetingNode) return;

    const hour = new Date().getHours();
    let timeOfDay = 'Morning';
    if (hour >= 12 && hour < 17) timeOfDay = 'Afternoon';
    else if (hour >= 17) timeOfDay = 'Evening';

    greetingNode.textContent = `Good ${timeOfDay}, ${name.split(' ')[0]} 👋`;
}

function renderDashboard() {
    const tasks = getTasks();
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Update Stat Cards
    const totalEl = document.getElementById('statTotal');
    const completedEl = document.getElementById('statCompleted');
    const pendingEl = document.getElementById('statPending');
    const rateEl = document.getElementById('statRate');

    if (totalEl) totalEl.textContent = total;
    if (completedEl) completedEl.textContent = completed;
    if (pendingEl) pendingEl.textContent = pending;
    if (rateEl) rateEl.textContent = `${completionRate}%`;

    // Update Visual Progress Bar Widget
    const progressText = document.getElementById('progressText');
    const progressFill = document.getElementById('progressFill');

    if (progressText) progressText.textContent = `${completed} of ${total} tasks completed`;
    if (progressFill) progressFill.style.width = `${completionRate}%`;

    // Render Recent / Today Tasks Widget List
    const recentTasksContainer = document.getElementById('recentTasksList');
    if (!recentTasksContainer) return;

    recentTasksContainer.innerHTML = '';

    if (tasks.length === 0) {
        recentTasksContainer.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                <p style="font-size: 2rem; margin-bottom: 0.5rem;">🎯</p>
                <p style="font-weight: 600;">No tasks created yet</p>
                <p style="font-size: 0.85rem; margin-top: 0.25rem;">Create your first task to start tracking progress.</p>
                <a href="create-task.html" class="btn btn-primary btn-sm" style="margin-top: 1rem; display: inline-flex;">+ Create Task</a>
            </div>
        `;
        return;
    }

    // Display first 5 recent tasks
    const recentTasks = tasks.slice(0, 5);
    recentTasks.forEach(task => {
        const item = createDashboardTaskCard(task);
        recentTasksContainer.appendChild(item);
    });
}

function createDashboardTaskCard(task) {
    const div = document.createElement('div');
    div.className = `task-card-item${task.completed ? ' completed' : ''}`;
    div.dataset.id = task.id;

    // Priority badge class
    let badgeClass = 'badge-low';
    if (task.priority === 'High') badgeClass = 'badge-high';
    if (task.priority === 'Medium') badgeClass = 'badge-medium';

    div.innerHTML = `
        <div class="task-card-left">
            <label class="checkbox-container" title="${task.completed ? 'Mark incomplete' : 'Mark completed'}">
                <input type="checkbox" ${task.completed ? 'checked' : ''} data-action="toggle">
            </label>
            <div class="task-info">
                <span class="task-title">${escapeHTML(task.title)}</span>
                <div class="task-meta">
                    <span class="badge ${badgeClass}">${task.priority} Priority</span>
                    <span class="badge badge-category">${task.category}</span>
                    <span>📅 Due: ${task.dueDate || 'No date'}</span>
                </div>
            </div>
        </div>
        <div class="task-actions-group">
            <a href="edit-task.html?id=${task.id}" class="btn btn-secondary btn-sm" title="Edit task">✏️ Edit</a>
            <button type="button" class="btn btn-secondary btn-sm" data-action="delete" title="Delete task">🗑️</button>
        </div>
    `;

    // Event handlers for inline toggle and delete in widget
    div.addEventListener('click', (e) => {
        const target = e.target;
        if (target.matches('[data-action="toggle"]')) {
            toggleDashboardTask(task.id);
        } else if (target.closest('[data-action="delete"]')) {
            deleteDashboardTask(task.id);
        }
    });

    return div;
}

function toggleDashboardTask(id) {
    let tasks = getTasks();
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks(tasks);
        renderDashboard();
    }
}

function deleteDashboardTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        let tasks = getTasks();
        tasks = tasks.filter(t => t.id !== id);
        saveTasks(tasks);
        renderDashboard();
    }
}

function escapeHTML(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
