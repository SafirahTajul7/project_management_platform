from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from typing import Annotated

from app.database import get_db
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectResponse
from app.services.project_service import ProjectService
from app.routers.auth import get_current_user

router = APIRouter(prefix="/projects", tags=["Projects"])


def get_authenticated_user(
    authorization: Annotated[str | None, Header()] = None,
    db: Session = Depends(get_db)
):
    """
    Extract token from Authorization header and return current user.
    Every project route uses this as a dependency — meaning every
    project route is protected and requires login.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid authorization header"
        )

    token = authorization.split(" ")[1]  # Extract token from "Bearer <token>"
    return get_current_user(token, db)


@router.get("/", response_model=list[ProjectResponse])
def get_projects(
    db: Session = Depends(get_db),
    current_user=Depends(get_authenticated_user)
):
    """Get all projects for the logged-in user"""
    return ProjectService.get_all_projects(db, current_user.id)


@router.post("/", response_model=ProjectResponse, status_code=201)
def create_project(
    project_data: ProjectCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_authenticated_user)
):
    """Create a new project"""
    return ProjectService.create_project(db, project_data, current_user.id)


@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_authenticated_user)
):
    """Get a single project by ID"""
    project = ProjectService.get_project_by_id(db, project_id, current_user.id)

    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )

    return project


@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    update_data: ProjectUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_authenticated_user)
):
    """Update an existing project"""
    project = ProjectService.update_project(db, project_id, current_user.id, update_data)

    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )

    return project


@router.delete("/{project_id}", status_code=204)
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_authenticated_user)
):
    """Delete a project"""
    deleted = ProjectService.delete_project(db, project_id, current_user.id)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )