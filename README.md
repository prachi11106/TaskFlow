# TaskFlow – Project Management & Team Collaboration Platform

TaskFlow is a full-stack project management and team collaboration platform designed to help teams organize projects, assign tasks, track progress, and collaborate through a centralized workspace.

## Features

- **Authentication:** User registration and login with JWT-based authentication.
- **Workspace Management:** Create and access a shared workspace.
- **Team Management:** Add team members and manage their workspace roles.
- **Project Management:** Create, view, update, and delete projects.
- **Task Management:** Create, assign, update, and delete tasks.
- **Kanban Board:** Track tasks through To Do, In Progress, Review, and Completed stages.
- **Task Collaboration:** Add comments to tasks.
- **Calendar:** View tasks and their due dates.
- **Notifications:** Receive notifications for task assignments, updates, and comments.
- **Dashboard:** View project and task progress.
- **User Settings:** View profile information and sign out.

## Technology Stack

### Frontend
- React
- Vite
- Tailwind CSS
- Framer Motion
- React Router
- Axios
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

## Project Structure

```text
Fullstack/
│
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   └── ...
│   ├── package.json
│   └── README.md
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB running locally or a MongoDB Atlas database
- Git
- A code editor such as Visual Studio Code

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Fullstack
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual repository URL.

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
```

Start the backend:

```bash
node server.js
```

The backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd Frontend
npm install
npm run dev
```

The frontend runs at:

`http://localhost:5173`

## Database

TaskFlow uses MongoDB for persistent data storage.

The application includes the following main data models:

| Model | Purpose |
|---|---|
| User | Stores registered user information and roles |
| Workspace | Stores workspace details and ownership |
| TeamMember | Tracks workspace membership and roles |
| Project | Stores project information and progress |
| Task | Stores tasks, assignments, priorities, statuses, and comments |
| Notification | Stores notifications for workspace users |

MongoDB Compass can be used to inspect the database and its collections.

## API Overview

All backend APIs use the `/api` prefix.

| Module | Endpoint | Purpose |
|---|---|---|
| Authentication | `/api/auth/register` | Register a user |
| Authentication | `/api/auth/login` | Log in |
| Authentication | `/api/auth/me` | Get logged-in user details |
| Workspace | `/api/workspaces/` | Create a workspace |
| Workspace | `/api/workspaces/my-workspace` | Get the user's workspace |
| Projects | `/api/projects/` | Retrieve and create projects |
| Projects | `/api/projects/:id` | Update or delete a project |
| Projects | `/api/projects/stats` | Retrieve project statistics |
| Team | `/api/team/` | Team management |
| Tasks | `/api/tasks/` | Retrieve and create tasks |
| Tasks | `/api/tasks/:id` | Update or delete a task |
| Tasks | `/api/tasks/:id/comments` | Retrieve or add task comments |
| Notifications | `/api/notifications/` | Retrieve notifications |
| Notifications | `/api/notifications/read-all` | Mark all notifications as read |
| Notifications | `/api/notifications/:id/read` | Mark a notification as read |

Protected endpoints require a valid JWT access token.

## Application Workflow

1. A user registers or logs in.
2. The workspace owner creates a workspace.
3. Team members are added to the workspace.
4. Projects are created and members are associated with them.
5. Tasks are created and assigned to team members.
6. Team members update task statuses and add comments.
7. The dashboard and calendar help track progress and deadlines.
8. Notifications keep users informed about relevant task activity.

## Security

- Passwords are hashed using bcryptjs.
- JWT authentication protects private API routes.
- Role-based authorization is used to restrict access.
- Backend controllers validate access to workspace and project resources.
- Environment variables are used for sensitive configuration.

**Important:** Never upload `.env`, database passwords, JWT secrets, or private credentials to GitHub.

## Testing

The application can be tested by:

- Registering and logging in with different user accounts.
- Creating a workspace and adding team members.
- Creating and managing projects and tasks.
- Updating task statuses and adding comments.
- Checking notifications and calendar entries.
- Testing protected routes with and without a valid token.
- Refreshing the application to verify database persistence.

## Future Improvements

Potential improvements include:

- Dedicated milestone management.
- A detailed activity feed.
- Project archiving.
- Additional task views and advanced filters.
- File attachments and user mentions.

## Author

**Prachi Kaushik**

TaskFlow – Project Management & Team Collaboration Platform

Developed as a full-stack academic project.