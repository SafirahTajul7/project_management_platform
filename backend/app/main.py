from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers.auth import router as auth_router
from app.routers.projects import router as projects_router

# Create all tables on startup if they don't exist yet
Base.metadata.create_all(bind=engine)

# Initialize the FastAPI app
app = FastAPI(
    title="Project Management API",
    description="A simple project management platform",
    version="1.0.0"
)

# CORS — allows frontend (React) to talk to backend
# Without this, browser will block requests from React to FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers — plug in all our routes
app.include_router(auth_router)
app.include_router(projects_router)


@app.get("/")
def root():
    return {"message": "Project Management API is running!"}