# TECH_STACK.md — Technical Decisions & Implementation Logic

This document explains the technology choices, architectural decisions, and implementation patterns used in this project.

---

## 1. Backend — Python + FastAPI

### Why FastAPI?

FastAPI was chosen over alternatives like Flask or Django REST Framework for several reasons:

- **Automatic documentation** — FastAPI auto-generates interactive Swagger UI at `/docs`. This means every endpoint is immediately testable without any extra tooling.
- **Type safety** — FastAPI uses Python type hints natively, which reduces bugs and makes code self-documenting.
- **Pydantic integration** — Request and response validation is built-in through Pydantic schemas, enforcing data integrity at the API boundary.
- **Performance** — FastAPI is one of the fastest Python frameworks, built on Starlette and using async support under the hood.

### Why not Django REST Framework?

Django brings a lot of boilerplate and is better suited for large applications with many features out of the box. For this project scope (CRUD + Auth), FastAPI is leaner and more explicit.

---

## 2. Database — SQLite + SQLAlchemy ORM

### Why SQLite?

The assessment specifies that **local execution is sufficient** with no public deployment required. SQLite is ideal because:

- **Zero setup** — No external database server to install or configure. The database is a single `.db` file that lives inside the project folder.
- **Portable** — Anyone who clones the repo can run it immediately without any database configuration.
- **Sufficient for scope** — For a local project management tool, SQLite handles concurrent reads and writes adequately.

### Swappable to PostgreSQL

Because we use SQLAlchemy as an ORM abstraction layer, switching to PostgreSQL in production only requires changing **one line** in `database.py`:

```python
# SQLite (current)
DATABASE_URL = "sqlite:///./projectmanager.db"

# PostgreSQL (production)
DATABASE_URL = "postgresql://user:password@localhost/dbname"
```

No other code changes are needed — this demonstrates the value of the abstraction layer.

### Why SQLAlchemy ORM?

SQLAlchemy maps Python classes to database tables. This applies the OOP principle of **abstraction** — we interact with Python objects instead of writing raw SQL. It also provides:

- Relationship management (`User.projects`, `Project.owner`)
- Automatic schema generation via `Base.metadata.create_all()`
- Protection against SQL injection

---

## 3. Authentication — JWT (JSON Web Tokens)

### Why JWT?

JWT was chosen for authentication because it is **stateless** — the server does not need to store session data. Instead, the token itself contains the user's identity (encoded + signed), and the server just verifies the signature on each request.

**Flow:**
```
1. User logs in with username + password
2. Server verifies credentials
3. Server returns a signed JWT token (expires in 30 minutes)
4. Frontend stores token in localStorage
5. Every subsequent request includes the token in the Authorization header
6. Server decodes and verifies the token to identify the user
```

### Why not sessions?

Sessions require server-side storage (database or memory), which adds complexity. JWT is self-contained and simpler for a single-server local application.

### Password Security

Passwords are **never stored in plain text**. We use `bcrypt` hashing via `passlib`:

```python
# Store
hashed = pwd_context.hash(plain_password)

# Verify
is_valid = pwd_context.verify(plain_password, hashed_password)
```

bcrypt is intentionally slow (computationally expensive), which makes brute-force attacks impractical.

---

## 4. Architecture Pattern — Layered Architecture

The backend follows a **4-layer architecture** with clear separation of concerns:

```
Request → Router → Service → Model → Database
```

| Layer | Folder | Responsibility |
|---|---|---|
| **Router** | `routers/` | Receive HTTP requests, return HTTP responses |
| **Service** | `services/` | Business logic, data manipulation |
| **Schema** | `schemas/` | Validate input/output data shapes |
| **Model** | `models/` | Define database table structure |

### Why this separation?

- **Routers** don't contain business logic — they delegate to services. This keeps routes thin and readable.
- **Services** don't know about HTTP — they only deal with data. This makes them independently testable.
- **Schemas** act as a contract between the API and its consumers — frontend always knows exactly what shape of data to expect.
- **Models** are the single source of truth for the database structure.

---

## 5. OOP Principles Applied

### Inheritance
```python
class Base(DeclarativeBase): pass

class User(Base):     # inherits Base → becomes a DB table
class Project(Base):  # inherits Base → becomes a DB table
```

Both `User` and `Project` inherit from `Base`, which gives them the SQLAlchemy ORM capabilities without repeating boilerplate.

### Encapsulation
```python
class AuthService:
    @staticmethod
    def hash_password(plain_password): ...
    
    @staticmethod
    def verify_token(token): ...
    
    @staticmethod
    def authenticate_user(db, username, password): ...
```

All authentication logic is encapsulated inside `AuthService`. Routers call these methods without knowing the implementation details — they don't know what hashing algorithm is used or how tokens are structured.

### Abstraction
Pydantic schemas separate the internal database model from the API response:

```python
# DB stores hashed_password — but UserResponse never exposes it
class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    created_at: datetime
    # hashed_password is intentionally absent
```

### Enum (Data Structure)
```python
class ProjectStatus(str, enum.Enum):
    TODO = "todo"
    IN_PROGRESS = "in_progress"
    DONE = "done"
```

Using Python Enum enforces a fixed set of valid values at both the Python level and the database level. The database will reject any value outside this set.

---

## 6. Frontend — React + Vite

### Why React?

React was chosen for its **component-based architecture** which directly maps to the evaluation criteria of component reusability:

- `<Modal />` — generic modal, accepts any children
- `<ProjectCard />` — reusable card with props for project data and callbacks
- `<Navbar />` — shared across all pages, reads from AuthContext

### Why Vite over Create React App?

Vite offers significantly faster development server startup and hot module replacement (HMR). For local development, this translates to a better developer experience.

### State Management — React Context API

**Why not Redux?**

Redux is powerful but introduces significant boilerplate (actions, reducers, store). For this application, the only global state needed is authentication (token + user). React Context API handles this cleanly:

```javascript
// Any component can access auth state with one line
const { user, login, logout, isAuthenticated } = useAuth();
```

### API Layer — Axios with Interceptors

All API calls are centralized in `api/projectApi.js`. An **Axios interceptor** automatically attaches the JWT token to every outgoing request:

```javascript
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

This means no individual API call needs to manually handle token injection — it's handled once, centrally. This is the **DRY (Don't Repeat Yourself)** principle in practice.

---

## 7. Data Structures Used

| Structure | Where | Why |
|---|---|---|
| **Array/List** | `projects` state in React, `get_all_projects()` return | Ordered collection of project objects |
| **Object/Dict** | `statusConfig`, `priorityColor` in React components | O(1) key lookup for color/label mapping |
| **Enum** | `ProjectStatus`, `ProjectPriority` | Constrained value set, prevents invalid states |
| **Hash Map** | `model_dump(exclude_unset=True)` in update service | Only iterate over fields that were actually changed |

---

## 8. Security Considerations

| Concern | Solution |
|---|---|
| Password storage | bcrypt hashing — never plain text |
| API authorization | JWT token required for all project endpoints |
| Data ownership | Every query filters by `owner_id` — users can only access their own projects |
| Input validation | Pydantic schemas validate all incoming data before it reaches the database |
| CORS | Configured to only allow requests from `localhost:5173` |