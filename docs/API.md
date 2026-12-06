# TaskFlow – API Documentation

## 1. API Overview

TaskFlow uses a RESTful API built with Node.js and Express.js.

The backend handles authentication, workspace management, project management, team collaboration, tasks, and notifications.

**Base URL (local development):**

`http://localhost:5000/api`

## 2. Authentication

Authentication endpoints manage user registration, login, and user verification.

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/register` | Register a new user | Public |
| POST | `/auth/login` | Log in an existing user | Public |
| GET | `/auth/me` | Retrieve logged-in user details | Protected |

Protected requests use a JWT token in the Authorization header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## 3. Workspace APIs

Workspace endpoints allow users to create and access their workspace.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/workspaces/` | Create a workspace |
| GET | `/workspaces/my-workspace` | Retrieve the logged-in user's workspace |

## 4. Project APIs

Project endpoints support project creation and management.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/projects/` | Retrieve projects |
| POST | `/projects/` | Create a project |
| GET | `/projects/stats` | Retrieve project statistics |
| PUT | `/projects/:id` | Update a project |
| DELETE | `/projects/:id` | Delete a project |

## 5. Team Management APIs

Team endpoints support workspace member management.

| Method | Endpoint Group | Description |
|---|---|---|
| GET | `/team/` | Retrieve team information |
| POST | `/team/` | Team member management operations |
| PUT | `/team/:id` | Member update operations |
| DELETE | `/team/:id` | Member removal operations |

*Note: Confirm the exact HTTP methods and route paths in `backend/routes/teamRoutes.js` before presenting this table as the final endpoint specification.*

## 6. Task APIs

Task endpoints support task creation, assignment, updates, deletion, and comments.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/tasks/` | Retrieve tasks |
| POST | `/tasks/` | Create a task |
| PUT | `/tasks/:id` | Update a task |
| DELETE | `/tasks/:id` | Delete a task |
| GET | `/tasks/:id/comments` | Retrieve task comments |
| POST | `/tasks/:id/comments` | Add a task comment |

## 7. Notification APIs

Notification endpoints allow users to retrieve and manage their notifications.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/notifications/` | Retrieve notifications |
| PUT | `/notifications/read-all` | Mark all notifications as read |
| PUT | `/notifications/:id/read` | Mark a notification as read |
| DELETE | `/notifications/:id` | Delete a notification |

## 8. HTTP Status Codes

The backend may return the following HTTP status codes depending on the request result.

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request or validation error |
| 401 | Authentication required or invalid token |
| 403 | Access denied |
| 404 | Resource not found |
| 500 | Internal server error |

## 9. API Security

- JWT authentication protects private endpoints.
- Authorization middleware checks user roles where required.
- Backend controllers verify access to workspace and project resources.
- Passwords are hashed before being stored.
- Sensitive configuration is maintained in environment variables.

## 10. API Testing

The APIs can be tested using Postman or PowerShell.

Recommended testing sequence:

1. Register a user.
2. Log in and obtain a JWT token.
3. Access the protected user profile endpoint.
4. Create a workspace.
5. Create a project.
6. Add team members.
7. Create and assign tasks.
8. Update task status.
9. Add a task comment.
10. Retrieve notifications.

Also test invalid tokens, missing fields, unauthorized access, and requests for nonexistent records.

---

**Project:** TaskFlow – Project Management & Team Collaboration Platform  
**Backend:** Node.js and Express.js  
**Database:** MongoDB  
**Author:** Prachi Kaushik