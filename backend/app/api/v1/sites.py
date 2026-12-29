"""Run one bounded, read-only fixture scan at a time."""

import json
import subprocess
from pathlib import Path
from threading import Lock
from typing import Any, Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.api.v1.projects import Owner
from app.repositories.projects import owned, save

router = APIRouter()
lock = Lock()


class Target(BaseModel):
    url: Literal["http://localhost:4179"]
    permission: Literal[True]
    goal: Literal["Find price", "Join"]
    count: int = Field(ge=1, le=3)


@router.post("/projects/{pid}/scan")
def scan(pid: str, owner: Owner, target: Target) -> dict[str, Any]:
    p = owned(owner, pid)
    if not p.get("people"):
        raise HTTPException(422, "Generate personas first")
    if not lock.acquire(False):
        raise HTTPException(409, "Another scan is running")
    try:
        raw = subprocess.run(
            ["node", "scan.mjs", str(target.count), target.goal],
            cwd=Path(__file__).resolve().parents[4] / "frontend",
            capture_output=True,
            timeout=40,
            check=True,
        )
        result = json.loads(raw.stdout)
    except (subprocess.SubprocessError, ValueError):
        raise HTTPException(502, "Scan failed. Check Chromium installation.") from None
    finally:
        lock.release()
    rank = ["Blocker", "Major", "Minor", "Polish"]
    result["issues"].sort(key=lambda i: rank.index(i["severity"]))
    result["walks"] = []
    for a in p["people"][-target.count :]:
        result["walks"].append(
            {
                "name": a["name"],
                "goal": target.goal,
                "thought": a["objection"],
                **result["paths"][len(result["walks"])],
            }
        )
    p["scan"] = result
    save(owner, p)
    return p
