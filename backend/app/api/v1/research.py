"""Save validated research alongside its source."""

from typing import Any

from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.ai.workflows.research import research
from app.api.v1.projects import Owner
from app.repositories.projects import owned, save

router = APIRouter()


class Notes(BaseModel):
    source: str = Field(max_length=4000)


@router.post("/projects/{pid}/research")
def run(pid: str, owner: Owner, notes: Notes) -> dict[str, Any]:
    p = owned(owner, pid)
    p["research"] = research(p, notes.source.strip())
    save(owner, p)
    return p
