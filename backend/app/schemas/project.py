from pydantic import BaseModel
from datetime import datetime
from app.models.project import ProjectStatus, ProjectPriority


# Data yang frontend hantar masa CREATE project
class ProjectCreate(BaseModel):
    title: str
    description: str | None = None
    status: ProjectStatus = ProjectStatus.TODO
    priority: ProjectPriority = ProjectPriority.MEDIUM


# Data yang frontend hantar masa UPDATE project
# Semua optional — sebab user mungkin nak update 1 field je
class ProjectUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    status: ProjectStatus | None = None
    priority: ProjectPriority | None = None


# Data yang kita RETURN balik ke frontend
class ProjectResponse(BaseModel):
    id: int
    title: str
    description: str | None
    status: ProjectStatus
    priority: ProjectPriority
    owner_id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}