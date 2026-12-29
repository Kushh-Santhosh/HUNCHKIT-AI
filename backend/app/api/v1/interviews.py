"""Immutable persona batches and bounded interview transcripts."""

from threading import Lock
from typing import Any
from uuid import uuid4

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.ai.provider import generate
from app.api.v1.projects import Owner
from app.repositories.projects import owned, save

router = APIRouter()
lock = Lock()


class Persona(BaseModel):
    name: str
    goal: str
    objection: str


class Batch(BaseModel):
    people: list[Persona] = Field(min_length=3, max_length=5)


class Reply(BaseModel):
    reply: str


class Input(BaseModel):
    segment: int = Field(0, ge=0)
    person: str = ""
    text: str = Field("", max_length=800)
    key: str = Field("", max_length=100)


@router.post("/projects/{pid}/personas")
def personas(pid: str, owner: Owner, data: Input) -> dict[str, Any]:
    p = owned(owner, pid)
    r = p.get("research", {})
    if data.segment >= len(r.get("segments", [])):
        raise HTTPException(422, "Select a segment first")
    segment = r["segments"][data.segment]
    batch, _ = generate(
        Batch,
        "Create three distinct synthetic roles with goals and objections, no demographic assumptions.",
        {"segment": segment, "finding": r["finding"]},
        {
            "people": [
                {"name": name, "goal": goal, "objection": objection}
                for name, goal, objection in [
                    (
                        "Coordinator",
                        "Save time",
                        "I would try a pilot if setup took ten minutes.",
                    ),
                    (
                        "Budget owner",
                        "Control costs",
                        "I would keep the free workaround until savings are measured.",
                    ),
                    (
                        "Operator",
                        "Avoid disruption",
                        "Switching tools mid-cycle could lose records.",
                    ),
                ]
            ]
        },
    )
    people = p.setdefault("people", [])
    for person in batch.people:
        people.append(
            {
                **person.model_dump(),
                "id": str(uuid4()),
                "segment": segment,
                "evidence": r["source"]
                or ", ".join(c["url"] for c in r.get("citations", [])),
                "version": len(people) + 1,
            }
        )
    save(owner, p)
    return p


@router.post("/projects/{pid}/interviews")
def interview(pid: str, owner: Owner, data: Input) -> dict[str, Any]:
    with lock:
        p = owned(owner, pid)
        person = next((a for a in p.get("people", []) if a["id"] == data.person), None)
        if not person:
            raise HTTPException(404, "Unknown persona")
        chats = p.setdefault("chats", {})
        history = chats.setdefault(data.person, [])
        if not data.text.strip() or not data.key:
            raise HTTPException(422, "Enter a question")
        if any(m["id"] == data.key for m in history):
            return p
        if len(history) >= 12:
            raise HTTPException(409, "Interview complete")
        answer, _ = generate(
            Reply,
            "Answer as the synthetic persona. Keep objections consistent and avoid claims of actual purchase.",
            {"persona": person, "history": history[-3:], "question": data.text},
            {
                "reply": person["objection"]
                + " My priority is to "
                + person["goal"].lower()
                + "."
            },
        )
        history.append({"id": data.key, "question": data.text, "reply": answer.reply})
        save(owner, p)
        return p
