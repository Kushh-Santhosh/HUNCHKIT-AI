"""Two rounds of simulated debate plus a source-constrained risk review."""

from hashlib import sha256
from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.ai.provider import generate, mode
from app.api.v1.interviews import lock
from app.api.v1.projects import Owner
from app.repositories.projects import owned, save

router = APIRouter()


class Panel(BaseModel):
    ids: list[str] = Field(min_length=3, max_length=3)


class Turn(BaseModel):
    text: str = Field(max_length=500)


class Discussion(BaseModel):
    lines: list[str] = Field(min_length=6, max_length=6)


class Risks(BaseModel):
    risks: list[str] = Field(min_length=1, max_length=5)
    tests: list[str] = Field(min_length=1, max_length=5)
    competitors: list[str]


@router.post("/projects/{pid}/focus")
def focus(pid: str, owner: Owner, panel: Panel) -> dict[str, Any]:
    with lock:
        p = owned(owner, pid)
        people = {a["id"]: a for a in p.get("people", [])}
        if len(set(panel.ids)) != 3 or not set(panel.ids) <= people.keys():
            raise HTTPException(
                422, "Choose three different versions from this project"
            )
        key = sha256((mode() + panel.model_dump_json()).encode()).hexdigest()
        if p.get("panel") == key:
            return p
        messages: list[dict[str, str]] = []
        for turn in range(2):
            for i, uid in enumerate(panel.ids):
                a = people[uid]
                previous = people[panel.ids[i - 1]]
                line = (
                    a["objection"]
                    if not turn
                    else "I hear "
                    + previous["name"]
                    + ", but I need to "
                    + a["goal"].lower()
                    + " before switching."
                )
                messages.append(
                    {
                        "id": key[:12] + "-" + str(len(messages) + 1),
                        "person": uid,
                        "speaker": a["name"],
                        "text": line,
                    }
                )
        discussion, _ = generate(
            Discussion,
            "Simulate two rounds of three distinct speakers in order. Give exactly six concise lines responding to each other.",
            {
                "idea": p["solution"] or p["title"],
                "speakers": [
                    {k: people[i][k] for k in ("name", "goal", "objection")}
                    for i in panel.ids
                ],
            },
            {"lines": [m["text"] for m in messages]},
        )
        for m, text in zip(messages, discussion.lines, strict=True):
            m["text"] = text
        p.update(panel=key, discussion=messages)
        save(owner, p)
        return p


@router.post("/projects/{pid}/kill")
def kill(pid: str, owner: Owner) -> dict[str, Any]:
    p = owned(owner, pid)
    source = p.get("research", {}).get("source", "")
    review, _ = generate(
        Risks,
        "Be a skeptical investor. Give failure risks and evidence required to proceed. Only name competitors explicitly in source.",
        {
            "title": p["title"],
            "problem": p["problem"],
            "source": source,
            "group": p.get("discussion", []),
        },
        {
            "risks": [
                "The existing workaround may already handle "
                + (p["problem"] or p["title"])
                + ".",
                "Switching costs could outweigh saved time.",
                "The user may not control the budget.",
            ],
            "tests": [
                "Observe a recent workaround and measure elapsed time.",
                "Run a timed pilot including setup.",
                "Ask the budget owner about their last purchase.",
            ],
            "competitors": [],
        },
    )
    review.competitors = [
        name for name in review.competitors if name.strip() and name in source
    ]
    p["review"] = {**review.model_dump(), "source": source}
    save(owner, p)
    return p
