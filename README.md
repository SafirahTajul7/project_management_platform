# ⚡ ProjectPro — Project Management Platform

A full-stack project management application built with **React** (frontend) and **FastAPI** (backend), using **SQLite** as the database.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Backend | Python + FastAPI |
| Database | SQLite + SQLAlchemy ORM |
| Auth | JWT (JSON Web Tokens) |
| Password Hashing | bcrypt via passlib |

---

## Project Structure

```
project-management/
├── backend/
│   ├── app/
│   │   ├── models/          # SQLAlchemy ORM models (User, Project)
│   │   ├── schemas/         # Pydantic schemas for request/response validation
│   │   ├── routers/         # API route handlers (auth, projects)
│   │   ├── services/        # Business logic (AuthService, ProjectService)
│   │   ├── database.py      # DB connection and session management
│   │   └── main.py          # FastAPI app entry point
│   └── requirements.txt
│
└── frontend/
    └── src/
        ├── api/             # Axios API calls (projectApi.js)
        ├── components/      # Reusable components (Navbar, ProjectCard, Modal)
        ├── context/         # Auth state management (AuthContext)
        └── pages/           # Route-level pages (Login, ProjectList, ProjectDetail)
```

---

## Prerequisites

Make sure you have the following installed:

- **Python 3.10+** → https://www.python.org/downloads/
- **Node.js 18+** → https://nodejs.org/

---

## Setup & Installation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd project-management
```

---

### 2. Backend Setup

```bash
# Navigate to backend folder
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

---

### 3. Frontend Setup

```bash
# Navigate to frontend folder (open a new terminal)
cd frontend

# Install dependencies
npm install
```

---

## Running the Application

You need **two terminals** running simultaneously.

### Terminal 1 — Start Backend

```bash
cd backend
venv\Scripts\activate        # Windows
source venv/bin/activate     # Mac/Linux

uvicorn app.main:app --reload
```

Backend will run at: **http://localhost:8000**

API docs (Swagger UI): **http://localhost:8000/docs**

---

### Terminal 2 — Start Frontend

```bash
cd frontend
npm run dev
```

Frontend will run at: **http://localhost:5173**

---

## Using the Application

### 1. Register an account
- Go to `http://localhost:5173`
- Click **Register**
- Fill in username, email, and password

### 2. Login
- Enter your username and password
- You will be redirected to the Projects dashboard

### 3. Create a Project
- Click **+ New Project**
- Fill in title, description, priority, and status
- Click **Create Project**

### 4. View / Edit a Project
- Click **View** on any project card
- Click **Edit** to modify project details
- Click **Save Changes** to update

### 5. Delete a Project
- Click **✕** on a project card, or
- Open the project and click **Delete**

---

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login and receive JWT token |

### Projects (requires authentication)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/projects/` | Get all projects for current user |
| POST | `/projects/` | Create a new project |
| GET | `/projects/{id}` | Get a single project by ID |
| PUT | `/projects/{id}` | Update a project |
| DELETE | `/projects/{id}` | Delete a project |

All project endpoints require the `Authorization: Bearer <token>` header.

---

## Database

The application uses **SQLite** — no external database setup required. The database file (`projectmanager.db`) is automatically created in the `backend/` folder when the server starts for the first time.

### Schema

**users**
```
id              INTEGER PRIMARY KEY
username        TEXT UNIQUE NOT NULL
email           TEXT UNIQUE NOT NULL
hashed_password TEXT NOT NULL
created_at      DATETIME
```

**projects**
```
id          INTEGER PRIMARY KEY
title       TEXT NOT NULL
description TEXT
status      ENUM (todo, in_progress, done)
priority    ENUM (low, medium, high)
owner_id    INTEGER FOREIGN KEY → users.id
created_at  DATETIME
updated_at  DATETIME
```

---

## Testing the API

Once the backend is running, visit **http://localhost:8000/docs** to access the interactive Swagger UI where you can test all API endpoints directly in the browser.