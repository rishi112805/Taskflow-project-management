
# TaskFlow – Team Project Management System

TaskFlow is a MERN stack project management application designed to help teams organise projects, manage tasks, track progress, and collaborate efficiently.

## Features

- User registration and login with JWT authentication
- Create, edit, and delete projects
- Create, assign, update, and delete tasks
- Task priorities and deadlines
- Kanban board with drag-and-drop task management
- Team member management
- Dashboard with project and task statistics
- Profile and password management

## Technology Stack

**Frontend**
- React.js
- Vite
- Tailwind CSS
- Axios
- React Router
- Recharts
- dnd-kit

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

## Project Structure

```text
Taskflow-project-management/
├── client/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       └── services/
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   └── routes/
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/rishi112805/Taskflow-project-management.git
cd Taskflow-project-management
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `server` directory using `.env.example` as a template.

Add your MongoDB connection string and a secure JWT secret.

### 4. Start the backend

```bash
npm run dev
```

### 5. Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Application Screenshots

## Application Screenshots

### Dashboard
![TaskFlow Dashboard](screenshots/dashboard.png)

### Projects
![Projects Management](screenshots/projects.png)

### Tasks
![Task Management](screenshots/tasks.png)

### Kanban Board
![Kanban Board](screenshots/kanban.png)

### Team Management
![Team Management](screenshots/team.png)

## Code0 Extension Usage

Document 3–5 genuine Code0 activities, including:
- What task you used Code0 for
- What suggestions it provided
- What you independently reviewed or tested

## Future Improvements

- Real-time team collaboration
- Notifications
- Advanced project analytics
- Automated testing

## Author

Developed as a MERN Stack Software Developer Internship assessment project.

