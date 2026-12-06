# TaskFlow – Database Schema Documentation

## 1. Database Overview

TaskFlow uses **MongoDB** as its database and **Mongoose** as its Object Data Modeling (ODM) library.

The database stores user accounts, workspaces, team memberships, projects, tasks, and notifications. These collections work together to support project management and team collaboration.

**Database name:** `TaskFlow`

## 2. Collections and Their Purpose

| Collection | Purpose |
|---|---|
| Users | Stores user accounts, login information, and roles |
| Workspaces | Stores workspace details and ownership |
| TeamMembers | Tracks users who belong to a workspace |
| Projects | Stores project details and progress |
| Tasks | Stores tasks, assignments, status, and comments |
| Notifications | Stores notifications for users |

## 3. Collection Details

### 3.1 User

The User collection stores registered account information.

| Field | Description |
|---|---|
| name | User's name |
| email | User's email address |
| password | Hashed password |
| role | User's application role |

Supported roles include:
- Admin
- Workspace Owner
- Project Manager
- Team Member

Passwords are hashed using bcryptjs before storage.

### 3.2 Workspace

The Workspace collection represents a shared working environment.

| Field | Description |
|---|---|
| name | Workspace name |
| description | Workspace description |
| owner | Reference to the workspace owner |
| members | Array of workspace member references and join dates |

A workspace connects its owner and team members to their projects and tasks.

### 3.3 TeamMember

The TeamMember collection tracks workspace membership.

| Field | Description |
|---|---|
| user | Reference to a User |
| workspace | Reference to a Workspace |
| role | Member's workspace role |
| status | Membership status |
| joinedAt | Date the member joined |

This collection supports workspace membership and role-based access.

### 3.4 Project

The Project collection stores information about individual projects.

| Field | Description |
|---|---|
| name | Project name |
| description | Project description |
| workspace | Reference to a Workspace |
| owner | Reference to the project owner |
| members | Project member references |
| status | Project status |
| priority | Project priority |
| startDate | Project start date |
| dueDate | Project deadline |
| progress | Project completion progress |

Project statuses include:
- Planning
- In Progress
- Completed
- On Hold

Project priorities include:
- Low
- Medium
- High

### 3.5 Task

The Task collection stores work items associated with projects.

| Field | Description |
|---|---|
| title | Task title |
| description | Task details |
| workspace | Reference to a Workspace |
| project | Reference to a Project |
| assignedTo | Assigned user reference |
| createdBy | User who created the task |
| priority | Task priority |
| status | Current task status |
| dueDate | Task deadline |
| completedAt | Completion date |
| comments | Embedded task comments |

Task statuses include:
- To Do
- In Progress
- Review
- Completed

Task priorities include:
- Low
- Medium
- High
- Urgent

Comments are stored with their content, author information, and timestamps.

### 3.6 Notification

The Notification collection stores updates for workspace users.

| Field | Description |
|---|---|
| recipient | User receiving the notification |
| workspace | Related workspace |
| title | Notification title |
| message | Notification description |
| type | Notification category |
| relatedTask | Related task reference |
| isRead | Read/unread status |
| timestamps | Creation and update dates |

Notification types include:
- Task Assigned
- Task Updated
- Task Comment
- Project Update
- Deadline
- General

## 4. Database Relationships

TaskFlow uses MongoDB ObjectId references to connect related documents.

```mermaid
erDiagram
    USER ||--o{ WORKSPACE : owns
    USER ||--o{ TEAM_MEMBER : joins
    WORKSPACE ||--o{ TEAM_MEMBER : contains
    WORKSPACE ||--o{ PROJECT : contains
    PROJECT ||--o{ TASK : contains
    USER ||--o{ TASK : assigned_to
    USER ||--o{ NOTIFICATION : receives
    TASK ||--o{ NOTIFICATION : relates_to
```

### Relationship Explanation

1. A user can own a workspace.
2. A workspace can contain multiple team members.
3. A workspace can contain multiple projects.
4. A project can contain multiple tasks.
5. Tasks can be assigned to users.
6. Users can receive multiple notifications.
7. Notifications can reference related tasks.

## 5. Data Persistence

MongoDB stores application data persistently. This means that workspace information, projects, tasks, comments, and notifications remain available after refreshing or reopening the application.

## 6. Data Security

- Passwords are stored as hashes rather than plain text.
- Authentication uses JSON Web Tokens.
- Protected backend routes require authentication.
- Workspace and project access is checked by backend authorization logic.
- Sensitive configuration is stored in environment variables.

## 7. Database Inspection

MongoDB Compass can be used to inspect the `TaskFlow` database and its collections.

It helps verify:
- Registered users
- Workspace records
- Team membership
- Project records
- Task assignments and comments
- Notifications

---

**Project:** TaskFlow – Project Management & Team Collaboration Platform  
**Database:** MongoDB  
**ODM:** Mongoose  
**Author:** Prachi Kaushik