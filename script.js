/**
 * Modern Todo List Web Application
 * Vanilla JavaScript (ES6+)
 * 
 * Features:
 * - LocalStorage persistence
 * - Input validation & character limit counter
 * - Task filter tabs (All, Active, Completed)
 * - Task statistics counters
 * - Inline task editing (with Enter/Escape keys)
 * - Task completion toggles
 * - Smooth task deletion animations
 * - Clear completed tasks functionality
 * - Accessible keyboard navigation & safe XSS-free DOM rendering
 */

// ==========================================
// CONSTANTS & APPLICATION STATE
// ==========================================
const STORAGE_KEY = 'todo_app_tasks';
const MAX_TASK_LENGTH = 150;

// Application State
let tasks = [];
let currentFilter = 'all'; // 'all' | 'active' | 'completed'
let editingTaskId = null;

// ==========================================
// DOM ELEMENT REFERENCES
// ==========================================
const todoForm = document.getElementById('todoForm');
const taskInput = document.getElementById('taskInput');
const charCount = document.getElementById('charCount');
const validationMessage = document.getElementById('validationMessage');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const emptyIcon = document.getElementById('emptyIcon');
const emptyTitle = document.getElementById('emptyTitle');
const emptySubtitle = document.getElementById('emptySubtitle');

// Filter Buttons
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');

// Statistics Elements
const statTotal = document.getElementById('statTotal');
const statActive = document.getElementById('statActive');
const statCompleted = document.getElementById('statCompleted');

// ==========================================
// INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    setupEventListeners();
    renderTasks();
    updateStats();
});

// ==========================================
// EVENT LISTENERS SETUP
// ==========================================
function setupEventListeners() {
    // Form submission (Add Task)
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        addTask();
    });

    // Character counter & clear error on input typing
    taskInput.addEventListener('input', () => {
        updateCharCounter();
        clearValidationError();
    });

    // Filter button clicks
    filterBtns.forEach((btn) => {
        btn.addEventListener('click', (e) => {
            const selectedFilter = e.currentTarget.getAttribute('data-filter');
            setFilter(selectedFilter);
        });
    });

    // Clear completed button click
    clearCompletedBtn.addEventListener('click', clearCompleted);

    // Event Delegation for Task List actions (Toggle, Edit, Delete, Save, Cancel)
    taskList.addEventListener('click', handleTaskListClick);
    taskList.addEventListener('keydown', handleTaskListKeyDown);
}

// ==========================================
// LOCAL STORAGE MANAGEMENT
// ==========================================
/**
 * Loads tasks array from browser LocalStorage
 */
function loadTasks() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        tasks = stored ? JSON.parse(stored) : [];
        // Ensure valid array structure
        if (!Array.isArray(tasks)) {
            tasks = [];
        }
    } catch (error) {
        console.error('Failed to load tasks from localStorage:', error);
        tasks = [];
    }
}

/**
 * Persists current tasks array to browser LocalStorage
 */
function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.error('Failed to save tasks to localStorage:', error);
    }
}

// ==========================================
// TASK OPERATIONS (CRUD)
// ==========================================
/**
 * Adds a new task to the task list
 */
function addTask() {
    const rawValue = taskInput.value;
    const trimmedValue = rawValue.trim();

    // 1. Validation: Check for empty or spaces-only input
    if (trimmedValue === '') {
        showValidationError('Please enter a task.');
        taskInput.focus();
        return;
    }

    // 2. Validation: Check character length limit
    if (trimmedValue.length > MAX_TASK_LENGTH) {
        showValidationError(`Task cannot exceed ${MAX_TASK_LENGTH} characters.`);
        taskInput.focus();
        return;
    }

    // Clear any previous validation errors
    clearValidationError();

    // Create task object
    const newTask = {
        id: generateUniqueId(),
        text: trimmedValue,
        completed: false,
        createdAt: Date.now()
    };

    // Add to state and save
    tasks.unshift(newTask); // Add new tasks to top of list
    saveTasks();

    // Reset input field & character counter
    taskInput.value = '';
    updateCharCounter();

    // Re-render UI
    renderTasks();
    updateStats();

    // Return focus to input for smooth continuous typing
    taskInput.focus();
}

/**
 * Toggles completion status of a task by ID
 */
function toggleTask(id) {
    const task = tasks.find((t) => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateStats();
    }
}

/**
 * Deletes a task by ID with a smooth exit transition
 */
function deleteTask(id) {
    const taskItem = taskList.querySelector(`li[data-id="${id}"]`);

    if (taskItem) {
        // Add deleting CSS class for exit animation
        taskItem.classList.add('deleting');

        // Remove from state & DOM after animation finishes
        setTimeout(() => {
            tasks = tasks.filter((t) => t.id !== id);
            saveTasks();
            renderTasks();
            updateStats();
        }, 250); // Matches CSS fadeOutSlideRight animation duration
    } else {
        tasks = tasks.filter((t) => t.id !== id);
        saveTasks();
        renderTasks();
        updateStats();
    }
}

/**
 * Enters inline edit mode for a task
 */
function startEditTask(id) {
    editingTaskId = id;
    clearValidationError();
    renderTasks();

    // Focus the inline edit input
    const editInputNode = taskList.querySelector(`li[data-id="${id}"] .edit-input`);
    if (editInputNode) {
        editInputNode.focus();
        // Move cursor to end of text
        editInputNode.setSelectionRange(editInputNode.value.length, editInputNode.value.length);
    }
}

/**
 * Saves modified text for an edited task
 */
function saveTaskEdit(id, newText) {
    const trimmed = newText.trim();

    if (trimmed === '') {
        showValidationError('Task text cannot be empty.');
        return;
    }

    if (trimmed.length > MAX_TASK_LENGTH) {
        showValidationError(`Task cannot exceed ${MAX_TASK_LENGTH} characters.`);
        return;
    }

    const task = tasks.find((t) => t.id === id);
    if (task) {
        task.text = trimmed;
        editingTaskId = null;
        clearValidationError();
        saveTasks();
        renderTasks();
    }
}

/**
 * Cancels editing mode without saving changes
 */
function cancelTaskEdit() {
    editingTaskId = null;
    clearValidationError();
    renderTasks();
}

/**
 * Clears all completed tasks
 */
function clearCompleted() {
    const completedCount = tasks.filter((t) => t.completed).length;

    if (completedCount === 0) {
        showValidationError('No completed tasks to clear.');
        setTimeout(clearValidationError, 2500);
        return;
    }

    // Animate completed tasks removal
    const completedNodes = taskList.querySelectorAll('.task-item.completed');
    completedNodes.forEach((node) => node.classList.add('deleting'));

    setTimeout(() => {
        tasks = tasks.filter((t) => !t.completed);
        saveTasks();
        renderTasks();
        updateStats();
        clearValidationError();
    }, 250);
}

// ==========================================
// FILTERING & STATISTICS
// ==========================================
/**
 * Sets current active filter tab
 */
function setFilter(filterName) {
    currentFilter = filterName;

    // Update active UI tab styling
    filterBtns.forEach((btn) => {
        const isSelected = btn.getAttribute('data-filter') === filterName;
        btn.classList.toggle('active', isSelected);
        btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
    });

    renderTasks();
}

/**
 * Recalculates and updates the stats badges
 */
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const active = total - completed;

    statTotal.textContent = total;
    statActive.textContent = active;
    statCompleted.textContent = completed;
}

// ==========================================
// UI RENDERING & DOM HELPERS
// ==========================================
/**
 * Renders the task list according to current filter state
 */
function renderTasks() {
    // Filter tasks based on selected tab
    const filteredTasks = tasks.filter((task) => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true; // 'all'
    });

    // Clear current DOM items safely
    taskList.innerHTML = '';

    // Handle Empty State
    if (filteredTasks.length === 0) {
        showEmptyState();
        return;
    }

    // Hide Empty State if tasks exist
    hideEmptyState();

    // Create DOM elements safely using document.createElement
    filteredTasks.forEach((task) => {
        const li = createTaskElement(task);
        taskList.appendChild(li);
    });
}

/**
 * Creates a single task DOM <li> element cleanly (XSS-safe)
 */
function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = `task-item${task.completed ? ' completed' : ''}`;
    li.dataset.id = task.id;

    // Check if task is currently in Edit Mode
    if (editingTaskId === task.id) {
        li.appendChild(createTaskEditTemplate(task));
    } else {
        li.appendChild(createTaskDisplayTemplate(task));
    }

    return li;
}

/**
 * Creates normal display layout for a task
 */
function createTaskDisplayTemplate(task) {
    const container = document.createDocumentFragment();

    // Left content wrapper (Checkbox + Text)
    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'task-content-wrapper';

    // Custom Checkbox Label
    const checkboxLabel = document.createElement('label');
    checkboxLabel.className = 'custom-checkbox';
    checkboxLabel.title = task.completed ? 'Mark task incomplete' : 'Mark task completed';

    const checkboxInput = document.createElement('input');
    checkboxInput.type = 'checkbox';
    checkboxInput.checked = task.completed;
    checkboxInput.setAttribute('aria-label', `Mark task "${task.text}" as ${task.completed ? 'incomplete' : 'completed'}`);

    const checkboxVisual = document.createElement('span');
    checkboxVisual.className = 'checkbox-visual';
    checkboxVisual.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

    checkboxLabel.appendChild(checkboxInput);
    checkboxLabel.appendChild(checkboxVisual);

    // Task Text Span (Safely assigned via textContent to prevent XSS)
    const textSpan = document.createElement('span');
    textSpan.className = 'task-text';
    textSpan.textContent = task.text;
    textSpan.title = 'Double-click to edit task';

    contentWrapper.appendChild(checkboxLabel);
    contentWrapper.appendChild(textSpan);

    // Right Action Buttons (Edit & Delete)
    const actionsWrapper = document.createElement('div');
    actionsWrapper.className = 'task-actions';

    // Edit Button
    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'icon-btn edit-btn';
    editBtn.setAttribute('data-action', 'edit');
    editBtn.setAttribute('aria-label', `Edit task "${task.text}"`);
    editBtn.title = 'Edit Task';
    editBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`;

    // Delete Button
    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'icon-btn delete-btn';
    deleteBtn.setAttribute('data-action', 'delete');
    deleteBtn.setAttribute('aria-label', `Delete task "${task.text}"`);
    deleteBtn.title = 'Delete Task';
    deleteBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`;

    actionsWrapper.appendChild(editBtn);
    actionsWrapper.appendChild(deleteBtn);

    container.appendChild(contentWrapper);
    container.appendChild(actionsWrapper);

    return container;
}

/**
 * Creates inline edit layout for a task
 */
function createTaskEditTemplate(task) {
    const container = document.createDocumentFragment();

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'task-content-wrapper';

    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'edit-input';
    editInput.value = task.text;
    editInput.maxLength = MAX_TASK_LENGTH;
    editInput.setAttribute('aria-label', 'Edit task description');

    contentWrapper.appendChild(editInput);

    const actionsWrapper = document.createElement('div');
    actionsWrapper.className = 'task-actions';

    // Save Button (✔)
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'icon-btn save-btn';
    saveBtn.setAttribute('data-action', 'save');
    saveBtn.setAttribute('aria-label', 'Save edited task');
    saveBtn.title = 'Save Changes (Enter)';
    saveBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

    // Cancel Button (✖)
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'icon-btn cancel-btn';
    cancelBtn.setAttribute('data-action', 'cancel');
    cancelBtn.setAttribute('aria-label', 'Cancel editing task');
    cancelBtn.title = 'Cancel Editing (Escape)';
    cancelBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;

    actionsWrapper.appendChild(saveBtn);
    actionsWrapper.appendChild(cancelBtn);

    container.appendChild(contentWrapper);
    container.appendChild(actionsWrapper);

    return container;
}

// ==========================================
// EVENT HANDLERS (DELEGATION)
// ==========================================
/**
 * Event Delegation click handler for task item child elements
 */
function handleTaskListClick(e) {
    const target = e.target;
    const taskItem = target.closest('.task-item');
    if (!taskItem) return;

    const taskId = Number(taskItem.dataset.id);

    // Checkbox toggle check
    if (target.matches('input[type="checkbox"]')) {
        toggleTask(taskId);
        return;
    }

    // Action buttons check
    const actionBtn = target.closest('[data-action]');
    if (actionBtn) {
        const action = actionBtn.getAttribute('data-action');
        if (action === 'edit') startEditTask(taskId);
        if (action === 'delete') deleteTask(taskId);
        if (action === 'save') {
            const editInputNode = taskItem.querySelector('.edit-input');
            if (editInputNode) saveTaskEdit(taskId, editInputNode.value);
        }
        if (action === 'cancel') cancelTaskEdit();
        return;
    }

    // Double-click on task text to edit
    if (target.classList.contains('task-text') && e.detail === 2) {
        startEditTask(taskId);
    }
}

/**
 * Keyboard event listener for edit input (Enter to save, Escape to cancel)
 */
function handleTaskListKeyDown(e) {
    const editInput = e.target.closest('.edit-input');
    if (!editInput) return;

    const taskItem = e.target.closest('.task-item');
    if (!taskItem) return;

    const taskId = Number(taskItem.dataset.id);

    if (e.key === 'Enter') {
        e.preventDefault();
        saveTaskEdit(taskId, editInput.value);
    } else if (e.key === 'Escape') {
        e.preventDefault();
        cancelTaskEdit();
    }
}

// ==========================================
// VALIDATION & HELPERS
// ==========================================
/**
 * Displays inline validation message box
 */
function showValidationError(message) {
    validationMessage.textContent = message;
    validationMessage.hidden = false;
}

/**
 * Clears inline validation message box
 */
function clearValidationError() {
    validationMessage.textContent = '';
    validationMessage.hidden = true;
}

/**
 * Updates character counter badge next to task input
 */
function updateCharCounter() {
    const length = taskInput.value.length;
    charCount.textContent = `${length}/${MAX_TASK_LENGTH}`;

    charCount.classList.toggle('warning', length >= 130 && length < MAX_TASK_LENGTH);
    charCount.classList.toggle('limit', length >= MAX_TASK_LENGTH);
}

/**
 * Updates empty state messages based on active filter tab
 */
function showEmptyState() {
    emptyState.hidden = false;

    if (currentFilter === 'active') {
        emptyIcon.textContent = '🎉';
        emptyTitle.textContent = 'No active tasks';
        emptySubtitle.textContent = "You've completed all your pending tasks!";
    } else if (currentFilter === 'completed') {
        emptyIcon.textContent = '⏳';
        emptyTitle.textContent = 'No completed tasks';
        emptySubtitle.textContent = 'Complete a task to see it listed here.';
    } else {
        emptyIcon.textContent = '🎯';
        emptyTitle.textContent = 'No tasks yet';
        emptySubtitle.textContent = 'Add your first task and get things done!';
    }
}

/**
 * Hides empty state illustration box
 */
function hideEmptyState() {
    emptyState.hidden = true;
}

/**
 * Generates a unique numeric ID for task objects
 */
function generateUniqueId() {
    return Date.now() + Math.floor(Math.random() * 1000);
}
