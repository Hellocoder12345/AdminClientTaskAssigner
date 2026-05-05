# Team Task Manager

A full-stack web application for team task management, featuring user authentication, project & team management, task tracking, and role-based access control (Admin/Member). 

## Features

- **Authentication**: JWT-based login and signup.
- **Role-Based Access Control**: Admins can create projects and assign tasks. Members can view projects and update tasks assigned to them.
- **Project Management**: Create and manage team projects.
- **Task Tracking**: Tasks have statuses (Todo, In Progress, Done) and due dates.
- **Dashboard**: Overview of tasks, statuses, and overdue items.
- **Premium UI**: Designed with glassmorphism, modern fonts, and smooth animations.

## Tech Stack

- **Frontend**: React, Vite, Vanilla CSS, React Router, Axios
- **Backend**: Node.js, Express, JSON Web Tokens (JWT), bcryptjs
- **Database**: SQLite (Development) / PostgreSQL (Production)
- **ORM**: Prisma

## Local Setup

### Prerequisites
- Node.js (v18+)
- npm

### 1. Clone & Install Dependencies
From the root directory, run:
```bash
npm install
```
*(This will automatically install dependencies for both the `api` and `client` folders via the postinstall script)*

### 2. Configure Environment Variables
In the `api` directory, create a `.env` file (if not exists):
```env
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET="your_jwt_secret_key"
```

### 3. Setup Database
```bash
cd api
npx prisma generate
npx prisma db push
```

### 4. Run Locally
**Terminal 1 (Backend):**
```bash
cd api
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd client
npm run dev
```

## Deployment (Railway)

This repository is configured as a monorepo for easy deployment on Railway.

1. Create a new project on Railway.
2. Connect your GitHub repository.
3. Add a PostgreSQL database service in Railway.
4. In your app service variables, set:
   - `DATABASE_URL` = (Your Railway Postgres URL)
   - `JWT_SECRET` = (A secure random string)
   - `NODE_ENV` = `production`
5. Railway will automatically detect the `package.json` at the root, run the `postinstall` script to set up Prisma and dependencies, then build the frontend and backend, and finally start the Express server serving the React app.
