"""Private project routes."""

from typing import Annotated, Any

from fastapi import APIRouter, Depends

from app.repositories.projects import owned
from app.security.auth import user
from app.services.projects import Change, Idea, projects, update

Owner = Annotated[str, Depends(user)]
router = APIRouter()


@router.get("/projects")
def index(owner: Owner) -> list[dict[str, Any]]:
    return projects(owner)


@router.post("/projects")
def create(owner: Owner, idea: Idea) -> dict[str, Any]:
    return update(owner, idea)


@router.get("/projects/{pid}")
def read(owner: Owner, pid: str) -> dict[str, Any]:
    return owned(owner, pid)


@router.patch("/projects/{pid}")
def edit(owner: Owner, pid: str, change: Change) -> dict[str, Any]:
    return update(owner, change, pid)
