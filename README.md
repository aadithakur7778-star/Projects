<<<<<<< HEAD
# TaskFlow - Modern Multi-Page Productivity Web Application

TaskFlow is a modern, responsive, multi-page SaaS task management application built using **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)**. It features user registration/login session management, dashboard analytics, task status/priority filtering, real-time search, inline task creation & editing, light/dark theme persistence, and user profile management—all powered by browser `localStorage`.

## 🚀 Features

- **Multi-Page SaaS Architecture**:
  - **Landing Page (`index.html`)**: Features section, hero banner, how-it-works steps, call to action.
  - **Register (`register.html`)**: Account registration with real-time form validation.
  - **Login (`login.html`)**: User credential authentication session management.
  - **Dashboard (`dashboard.html`)**: Dynamic task counters (Total, Completed, Pending, Completion Rate %) with visual progress bar.
  - **My Tasks (`tasks.html`)**: Multi-level filtering (Status, Priority, Category), real-time search, and sorting.
  - **Create Task (`create-task.html`)**: Task creation form with title, description, priority, category, and due date.
  - **Edit Task (`edit-task.html`)**: Task updating form pre-populated via URL query parameters.
  - **Profile (`profile.html`)**: User avatar, join date, task completion breakdown, and profile editing.
  - **Settings (`settings.html`)**: Dark/Light theme selection, notification preferences, and task cleanup.

- **Data Persistence**:
  - `localStorage` handles multi-user authentication, user-partitioned task storage, theme preferences, and active sessions.

- **Security & XSS Prevention**:
  - User-provided content is rendered safely using standard DOM methods (`textContent`, `createElement`).

- **Responsive Design**:
  - Custom CSS grid and flexible layout adapted for 320px, 375px, 768px, 1024px, and 1440px breakpoints.
  - Mobile hamburger drawer sidebar.

---

## 📁 Project Folder Structure

```text
c:/Users/MYC/OneDrive/Documents/Desktop/To-do-app/
├── index.html           # Landing Page
├── login.html           # Login Screen
├── register.html        # Registration Screen
├── dashboard.html       # Protected Main Dashboard
├── tasks.html           # Protected Task Management
├── create-task.html     # Protected Create Task Form
├── edit-task.html       # Protected Edit Task Form
├── profile.html         # Protected User Profile Page
├── settings.html        # Protected App Settings Page
│
├── css/
│   ├── style.css        # Global design system & theme variables
│   ├── auth.css         # Auth screens (Login & Register styling)
│   ├── dashboard.css    # Sidebar, topbar, cards & widgets
│   └── responsive.css   # Responsive layout breakpoints
│
├── js/
│   ├── app.js           # Core helpers, Auth Guard, LocalStorage helper, Theme manager
│   ├── auth.js          # Registration & Login validation handlers
│   ├── dashboard.js     # Dashboard stats calculations & progress bar
│   ├── tasks.js         # Task list rendering, search, filters & sorting
│   ├── profile.js       # Profile rendering & editable user details
│   └── settings.js      # Theme toggle & data options
│
└── README.md            # Documentation
```

---

## 💻 How to Run the Project

1. Open the project folder in any file explorer or terminal.
2. Double-click `index.html` to launch the application directly in your web browser.
3. Alternatively, serve using Python or VS Code Live Server:
   ```bash
   python -m http.server 8080
   ```
   Then open `http://localhost:8080` in your web browser.

---

## 🔮 Future Improvements

1. Connect to a REST API / Node.js backend with JWT authentication.
2. Add drag-and-drop Kanban task board view.
3. Export tasks to CSV / JSON files.
=======
# Projects
These are my major projects
>>>>>>> a872234451bb71703b880b5b9248540650549d32
