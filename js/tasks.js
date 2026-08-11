/**
 * TASKFLOW TASK MANAGEMENT LOGIC (tasks.js)
 * Full task list management: Real-time search, multi-level filtering, sorting, toggle & delete.
 */

let currentFilterStatus = 'all'; // 'all' | 'active' | 'completed'
let currentPriorityFilter = 'all'; // 'all' | 'High' | 'Medium' | 'Low'
let currentCategoryFilter = 'all'; // 'all' | 'Personal' | 'Work' | 'Study' | 'Shopping' | 'Other'
let currentSortBy = 'newest'; // 'newest' | 'oldest' | 'priority' | 'dueDate'
let searchQuery = '';

document.addEventListener('DOMContentLoaded', () => {
    requireAuth();
    setupTaskPageListeners();
    renderTasksList();
});

function setupTaskPageListeners() {
    // 1. Status Filter Pills (All, Active, Completed)
    const statusBtns = document.querySelectorAll('.pill-btn');
    statusBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            statusBtns.forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            currentFilterStatus = e.currentTarget.getAttribute('data-status');
            renderTasksList();
        });
    });

    // 2. Real-time Search Input
    const searchInput = document.getElementById('taskSearchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase().trim();
            renderTasksList();
        });
    }

    // 3. Priority Dropdown Filter
    const prioritySelect = document.getElementById('priorityFilter');
    if (prioritySelect) {
        prioritySelect.addEventListener('change', (e) => {
            currentPriorityFilter = e.target.value;
            renderTasksList();
        });
    }

    // 4. Category Dropdown Filter
    const categorySelect = document.getElementById('categoryFilter');
    if (categorySelect) {
        categorySelect.addEventListener('change', (e) => {
            currentCategoryFilter = e.target.value;
            renderTasksList();
        });
    }

    // 5. Sort Select
    const sortSelect = document.getElementById('sortBy');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            currentSortBy = e.target.value;
            renderTasksList();
        });
    }
}

function renderTasksList() {
    const container = document.getElementById('tasksListContainer');
    if (!container) return;

    let tasks = getTasks();

    // 1. Filter by Status
    if (currentFilterStatus === 'active') {
        tasks = tasks.filter(t => !t.completed);
    } else if (currentFilterStatus === 'completed') {
        tasks = tasks.filter(t => t.completed);
    }

    // 2. Filter by Priority
    if (currentPriorityFilter !== 'all') {
        tasks = tasks.filter(t => t.priority === currentPriorityFilter);
    }

    // 3. Filter by Category
    if (currentCategoryFilter !== 'all') {
        tasks = tasks.filter(t => t.category === currentCategoryFilter);
    }

    // 4. Real-time Search matching title, description, or category
    if (searchQuery !== '') {
        tasks = tasks.filter(t => {
            const titleMatch = t.title.toLowerCase().includes(searchQuery);
            const descMatch = (t.description || '').toLowerCase().includes(searchQuery);
            const catMatch = (t.category || '').toLowerCase().includes(searchQuery);
            return titleMatch || descMatch || catMatch;
        });
    }

    // 5. Sorting
    tasks.sort((a, b) => {
        if (currentSortBy === 'newest') {
            return (b.createdAt || 0) - (a.createdAt || 0);
        } else if (currentSortBy === 'oldest') {
            return (a.createdAt || 0) - (b.createdAt || 0);
        } else if (currentSortBy === 'priority') {
            const weight = { 'High': 3, 'Medium': 2, 'Low': 1 };
            return (weight[b.priority] || 0) - (weight[a.priority] || 0);
        } else if (currentSortBy === 'dueDate') {
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return new Date(a.dueDate) - new Date(b.dueDate);
        }
        return 0;
    });

    container.innerHTML = '';

    // Handle Empty State
    if (tasks.length === 0) {
        container.innerHTML = `
            <div class="card" style="text-align: center; padding: 3rem 1.5rem; color: var(--text-secondary);">
                <p style="font-size: 3rem; margin-bottom: 0.5rem;">🔍</p>
                <h3>No tasks found</h3>
                <p style="font-size: 0.9rem; margin-top: 0.25rem;">Try adjusting your search keywords or active filters.</p>
            </div>
        `;
        return;
    }

    // Build Task Cards safely using DOM methods
    tasks.forEach(task => {
        const card = createTaskCardNode(task);
        container.appendChild(card);
    });
}

function createTaskCardNode(task) {
    const div = document.createElement('div');
    div.className = `task-card-item${task.completed ? ' completed' : ''}`;
    div.dataset.id = task.id;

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
                ${task.description ? `<p class="task-desc">${escapeHTML(task.description)}</p>` : ''}
                <div class="task-meta">
                    <span class="badge ${badgeClass}">${task.priority} Priority</span>
                    <span class="badge badge-category">${task.category}</span>
                    <span>📅 ${task.dueDate ? 'Due: ' + task.dueDate : 'No due date'}</span>
                </div>
            </div>
        </div>
        <div class="task-actions-group">
            <a href="edit-task.html?id=${task.id}" class="btn btn-secondary btn-sm" title="Edit task">✏️ Edit</a>
            <button type="button" class="btn btn-secondary btn-sm" data-action="delete" title="Delete task">🗑️ Delete</button>
        </div>
    `;

    div.addEventListener('click', (e) => {
        const target = e.target;
        if (target.matches('[data-action="toggle"]')) {
            toggleTaskItem(task.id);
        } else if (target.closest('[data-action="delete"]')) {
            deleteTaskItem(task.id);
        }
    });

    return div;
}

function toggleTaskItem(id) {
    let tasks = getTasks();
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks(tasks);
        renderTasksList();
    }
}

function deleteTaskItem(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        let tasks = getTasks();
        tasks = tasks.filter(t => t.id !== id);
        saveTasks(tasks);
        renderTasksList();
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
