from sqlalchemy.orm import Session

from app.models.project import Project
from app.schemas.project import ProjectCreate, ProjectUpdate


class ProjectService:
    """
    OOP: Encapsulation — all project CRUD logic lives here.
    Routers just call these methods, they don't touch DB directly.
    """

    @staticmethod
    def get_all_projects(db: Session, owner_id: int) -> list[Project]:
        """
        Get all projects belonging to a specific user.
        Data structure: returns a List of Project objects
        """
        return db.query(Project).filter(Project.owner_id == owner_id).all()

    @staticmethod
    def get_project_by_id(db: Session, project_id: int, owner_id: int) -> Project | None:
        """
        Get a single project by ID.
        Also checks owner_id — user can only access THEIR projects
        """
        return db.query(Project).filter(
            Project.id == project_id,
            Project.owner_id == owner_id
        ).first()

    @staticmethod
    def create_project(db: Session, project_data: ProjectCreate, owner_id: int) -> Project:
        """
        Create a new project.
        owner_id comes from the logged-in user's token — not from request body
        """
        new_project = Project(
            title=project_data.title,
            description=project_data.description,
            status=project_data.status,
            priority=project_data.priority,
            owner_id=owner_id
        )

        db.add(new_project)
        db.commit()
        db.refresh(new_project)
        return new_project

    @staticmethod
    def update_project(
        db: Session,
        project_id: int,
        owner_id: int,
        update_data: ProjectUpdate
    ) -> Project | None:
        """
        Update an existing project.
        Only updates fields that are actually provided (partial update).
        Data structure: uses dict to iterate only over changed fields
        """
        project = ProjectService.get_project_by_id(db, project_id, owner_id)
        if not project:
            return None

        # exclude_unset=True — only update fields the user actually sent
        # If user only sends {"title": "new"}, we don't touch status/priority
        changes = update_data.model_dump(exclude_unset=True)
        for field, value in changes.items():
            setattr(project, field, value)

        db.commit()
        db.refresh(project)
        return project

    @staticmethod
    def delete_project(db: Session, project_id: int, owner_id: int) -> bool:
        """
        Delete a project.
        Returns True if deleted, False if not found.
        """
        project = ProjectService.get_project_by_id(db, project_id, owner_id)
        if not project:
            return False

        db.delete(project)
        db.commit()
        return True