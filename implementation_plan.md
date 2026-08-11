# Implementation Plan - Modern Todo List Web Application

Build a modern, polished, fully responsive Todo List web application using pure HTML5, CSS3, and Vanilla JavaScript (ES6+). The application will feature a card-based UI, inline validation, task filtering, dynamic statistics, inline editing, smooth keyframe animations, keyboard accessibility, and `localStorage` persistence.

## User Review Required

> [!NOTE]
> The project will be built directly in the workspace directory (`index.html`, `style.css`, `script.js`) so it can be opened immediately by double-clicking `index.html` in any web browser.

No external frameworks or preprocessors are used (strictly standard Web APIs, CSS variables, and modern ES6 JavaScript). SVG icons embedded cleanly via inline SVG for pixel-perfect rendering without external dependencies.

## Proposed Changes

### Structure & Layout

#### [NEW] [index.html](file:///c:/Users/MYC/OneDrive/Documents/Desktop/To-do-app/index.html)
- Semantic HTML5 structure with `<header>`, `<main>`, `<section>`, `<footer>`.
- Header with Title ("My Todo List"), Subtitle ("Organize your day, one task at a time").
- Form/Input area: `<input id="taskInput">` with placeholder "What needs to be done?", character counter badge, and `Add Task` button with SVG plus icon.
- Inline validation message box (`<div id="validationMessage">`).
- Task stats bar displaying Total, Active, Completed counts alongside "Clear Completed" action.
- Navigation/Filter tabs: `All`, `Active`, `Completed` with `aria-selected` state.
- Task list container (`<ul id="taskList">`).
- Empty state container (`<div id="emptyState">`) with contextual icons/illustrations and messages.
- Footer with text: "Built with HTML, CSS & JavaScript".

---

### Styling & Design System

#### [NEW] [style.css](file:///c:/Users/MYC/OneDrive/Documents/Desktop/To-do-app/style.css)
- CSS Custom Properties (Variables) for light/dark theme colors, typography, glassmorphism shadows, borders, radii, and transition durations.
- Typography: Inter/System UI font stack with high legibility.
- Responsive container layout centered vertically and horizontally with soft drop shadow and subtle glowing border.
- Card styling for tasks with hover elevation, subtle micro-interactions, focus rings for keyboard navigation.
- Checkbox custom styling with smooth check animation and strike-through transition on completed task text.
- Inline editing mode styles with active highlight border and action controls.
- CSS Keyframes: `@keyframes slideInDown`, `@keyframes fadeOutSlideRight`, `@keyframes pulseNotice`.
- Media queries for target breakpoints: 320px, 375px, 768px, 1024px, 1440px.

---

### Application Logic & Architecture

#### [NEW] [script.js](file:///c:/Users/MYC/OneDrive/Documents/Desktop/To-do-app/script.js)
- State management: `tasks` array, `currentFilter` ('all' | 'active' | 'completed').
- Core Functions:
  - `loadTasks()`: Fetch & parse array from `localStorage.getItem('todo_tasks')`.
  - `saveTasks()`: Serialize & write array to `localStorage.setItem('todo_tasks')`.
  - `addTask()`: Validate input, create new task object `{ id, text, completed, createdAt }`, update list, clear input.
  - `toggleTask(id)`: Toggle completed status, trigger smooth UI update and re-count.
  - `editTask(id)`: Switch task item into inline edit mode with auto-focused input.
  - `saveTaskEdit(id, text)`: Validate modified text and apply update.
  - `deleteTask(id)`: Apply exit animation CSS class, then remove item from state & DOM after animation.
  - `clearCompleted()`: Filter out completed tasks with animation and update UI.
  - `filterTasks(filterName)`: Update active filter tab state and filter displayed list.
  - `updateStats()`: Recalculate Total, Active, and Completed counts and update counter elements.
  - `renderTasks()`: Safely build DOM nodes using `document.createElement()` and `textContent` to prevent XSS.
  - `showValidationError(message)` / `clearValidationError()`: Inline error handling.
- Event Listeners: `DOMContentLoaded`, input `keydown` (Enter/Escape), filter click events, clear completed click event.

## Verification Plan

### Automated / Syntax Check
- Verify HTML, CSS, and JS files for syntax errors using `run_command` or static checks.

### Manual Verification in Browser
1. **Adding Tasks**: Add valid tasks, test spaces-only input, test empty input, test >150 character input.
2. **Keyboard Controls**: Press Enter to submit task, press Enter/Space on filter tabs and edit/delete buttons, press Escape to cancel edit.
3. **Editing Tasks**: Edit task text, test saving empty edit (should block/error), verify updated text saved.
4. **Deleting Tasks**: Delete task, verify exit animation, verify stats update.
5. **Toggling Status**: Check/uncheck task, verify strike-through and count updates.
6. **Filtering**: Switch between All, Active, Completed filter tabs, verify correct subset shown and empty states update appropriately.
7. **Clear Completed**: Click Clear Completed, verify completed items are removed.
8. **Persistence**: Refresh browser page, verify tasks and completion states persist accurately in `localStorage`.
9. **Responsiveness**: Test in browser across mobile (320px, 375px), tablet (768px), desktop (1024px+).
