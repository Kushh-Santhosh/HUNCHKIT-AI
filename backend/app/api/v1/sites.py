"""Run one bounded, read-only fixture scan at a time."""

import http.client
import json
import subprocess
import tempfile
from pathlib import Path
from threading import Lock
from typing import Any, Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, field_validator

from app.ai.provider import generate
from app.api.v1.projects import Owner
from app.sitetest.public import collect, safe


class Reaction(BaseModel):
    thought: str = Field(min_length=1, max_length=350)


from app.repositories.projects import owned, save

router = APIRouter()
lock = Lock()
running: dict[str, Path] = {}


@router.get("/projects/{pid}/scan-progress")
def progress(pid: str, owner: Owner) -> list[str]:
    owned(owner, pid)
    path = running.get(pid)
    if path:
        try:
            return path.read_text().splitlines()
        except FileNotFoundError:
            return []
    return []


class Target(BaseModel):
    url: str = Field(max_length=1500)

    @field_validator("url")
    @classmethod
    def validate_site(cls, value: str) -> str:
        if value != "http://localhost:4179":
            try:
                safe(value)
            except HTTPException as exc:
                raise ValueError(exc.detail) from None
        return value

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
        with tempfile.TemporaryDirectory(
            dir=Path(__file__).resolve().parents[3]
        ) as tmp:
            path = Path(tmp) / "progress"
            running[pid] = path
            args = ["node", "scan.mjs", str(target.count), target.goal, str(path)]
            if target.url != "http://localhost:4179":
                docs = Path(tmp) / "pages.json"
                docs.write_text(json.dumps(collect(target.url)))
                args = [
                    "node",
                    "public-scan.mjs",
                    str(docs),
                    str(path),
                    str(target.count),
                    target.goal,
                ]
            raw = subprocess.run(
                args,
                cwd=Path(__file__).resolve().parents[4] / "frontend",
                capture_output=True,
                timeout=40,
                check=True,
            )
            result = json.loads(raw.stdout)
            result["steps"] = path.read_text().splitlines()
    except (subprocess.SubprocessError, ValueError, OSError, http.client.HTTPException):
        raise HTTPException(
            502, "Scan failed. Check the public origin, TLS and Chromium."
        ) from None
    finally:
        running.pop(pid, None)
        lock.release()
    rank = ["Blocker", "Major", "Minor", "Polish"]
    result["issues"].sort(key=lambda i: rank.index(i["severity"]))
    result["walks"] = []
    for a in p["people"][-target.count :]:
        try:
            reaction, _ = generate(
                Reaction,
                "Give one short simulated first-person reaction to the observed path. Never invent findings.",
                {
                    "role": a["name"],
                    "goal": target.goal,
                    "priority": a["goal"],
                    "path": result["paths"][len(result["walks"])],
                },
                {"thought": a["objection"]},
            )
        except HTTPException as exc:
            result["ai_error"] = exc.detail
            break
        result["walks"].append(
            {
                "name": a["name"],
                "goal": target.goal,
                "thought": reaction.thought,
                **result["paths"][len(result["walks"])],
            }
        )
    p = owned(owner, pid)
    p["scan"] = result
    save(owner, p)
    return p
