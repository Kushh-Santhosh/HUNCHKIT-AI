"""Validate founder input and preserve project identity."""

import json
import uuid
from typing import Any

from pydantic import BaseModel, ConfigDict, Field

from app.repositories import cloud
from app.repositories.projects import db, owned, save


class Idea(BaseModel):
    model_config = ConfigDict(
        str_strip_whitespace=True, str_max_length=2000, extra="forbid"
    )
    title: str = Field(min_length=1, max_length=120)
    problem: str = ""
    solution: str = ""
    audience: str = ""
    geography: str = ""
    business_model: str = ""


class Change(BaseModel):
    title: str | None = Field(None, min_length=1, max_length=120, pattern=r"\S")
    archived: bool | None = None


def projects(owner: str) -> list[dict[str, Any]]:
    if cloud.enabled():
        return cloud.list_projects(owner)
    return [
        json.loads(r[0])
        for r in db().execute(
            "select data from projects where owner=? order by rowid desc", (owner,)
        )
    ]


def update(owner: str, data: Idea | Change, pid: str = "") -> dict[str, Any]:
    p = owned(owner, pid) if pid else {"id": str(uuid.uuid4()), "archived": False}
    p.update(data.model_dump(exclude_none=True))
    save(owner, p)
    return p
