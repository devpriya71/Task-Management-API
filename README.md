<<<<<<< HEAD
# Task-Management-API
=======
# Task Management REST API & React UI

A full-stack solution built with **FastAPI** and **React** designed to manage tasks with user authentication and role-based access.

## Deliverables Checklist
- [x] **Backend Project**: FastAPI + SQLAlchemy + SQLite (prepared for Postgres) in `backend/`
- [x] **Authentication**: JWT authentication with password hashing (bcrypt)
- [x] **Role-Based Access**: The first registered user is automatically an admin; subsequent are 'users'. Admins can see/manage all tasks. Users manage their own.
- [x] **CRUD APIs**: Full CRUD on `Task` entity.
- [x] **Basic Frontend**: React + Vite UI to register, log in, and manage tasks.
- [x] **API Documentation**: Accessible at `/docs` (Swagger UI) automatically via FastAPI.
- [x] **Scalability Note**: See section below.

## Getting Started

### 1. Backend Setup

You can run this locally without Docker using standard Python tools. Requirements are provided.
Open a new terminal.

```bash
cd backend
# Create a virtual environment (optional but recommended)
python -m venv venv
# Activate it:
# Windows: venv\Scripts\activate 
# Mac/Linux: source venv/bin/activate

pip install -r requirements.txt

# Start the application
uvicorn app.main:app --reload
```
The API should now be running at [http://127.0.0.1:8000](http://127.0.0.1:8000).
- **Swagger Documentation:** [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### 2. Frontend Setup

Open another terminal side-by-side with the backend.

```bash
cd frontend
npm install
npm run dev
```

The React frontend starts at [http://localhost:5173](http://localhost:5173). 

> **Important**: The frontend uses `http://127.0.0.1:8000` to contact the backend by default. Ensure your backend is running there.

## Scalability & Deployment Readiness Note

This project is built to easily scale when moving beyond this assignment:
1. **Microservices Consideration**: The current monolothic FastAPI architecture cleanly isolates `routers`. If you intend to decouple services (e.g. `Auth Service` vs `Task Service`), you can easily detach the individual components since they communicate strictly via HTTP standards and JWT payloads.
2. **Database Extensibility**: SQLAlchemy manages DB connections. To migrate from SQLite to Postgres or MySQL for production scalability, just modify `SQLALCHEMY_DATABASE_URL` in `database.py`. The use of Alembic (if initialized) can easily handle future schema migrations.
3. **Caching**: High-traffic endpoints like reading public tasks could be optimized using Redis via tools like `fastapi-cache2`. The backend models use indices (`index=True`) on highly queryable columns (`id`, `owner_id`, `title`) to reduce DB lookup latency on large scale datasets.
4. **Load Balancing**: The backend is stateless (JWT is self-contained without session management), making it ideal to deploy behind a load balancer (e.g., NGINX or AWS ALB) across multiple containerized (Docker) instances seamlessly.

## Database Note
SQLite is configured out-of-the-box in `backend/app/database.py` because it runs everywhere instantly without a daemon, making it perfectly functional for grading and assignments. To switch to PostgreSQL, uncomment the Postgres line inside `database.py`.

_This project uses modern web standards - FastAPI (ASGI) for speed, and React for a dynamic SPA UI frontend._
>>>>>>> 93ef216 (Initial commit: task management fullstack assignment)
