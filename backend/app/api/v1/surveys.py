"""Opaque survey links, immutable questions and consented counts."""

import hashlib
import json
import secrets
import time
from typing import Any, Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from app.api.v1.projects import Owner
from app.repositories import cloud
from app.repositories.projects import db, owned

router = APIRouter()


class Draft(BaseModel):
    predictions: list[Literal["Yes", "No", "Unsure"]] = Field(default_factory=list)
    questions: list[str] = Field(min_length=5, max_length=10)


class Link(BaseModel):
    token: str = Field(min_length=40, max_length=64)


class Response(Link):
    model_config = ConfigDict(extra="forbid")
    consent: Literal[True]
    answers: list[Literal["Yes", "No", "Unsure"]]
    key: str = Field(min_length=16, max_length=64)


def digest(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def setup() -> None:
    if cloud.enabled():
        return
    db().executescript("""
 create table if not exists survey(pid text primary key,hash text unique,questions text,active integer);
 create table if not exists responses(hash text,key text,answers text,at real,primary key(hash,key));
 """)


@router.post("/projects/{pid}/publish")
def publish(pid: str, owner: Owner, data: Draft) -> dict[str, str]:
    owned(owner, pid)
    setup()
    if any(not q.strip() or len(q) > 240 for q in data.questions):
        raise HTTPException(422, "Check questions")
    if data.predictions and len(data.predictions) != len(data.questions):
        raise HTTPException(422, "Match each prediction")
    token = secrets.token_urlsafe(32)
    if cloud.enabled():
        cloud.request(
            "surveys",
            "POST",
            data={
                "project_id": pid,
                "token_digest": digest(token),
                "payload": data.model_dump(),
            },
        )
        return {"token": token}
    if (
        not db()
        .execute(
            "insert or ignore into survey values(?,?,?,1)",
            (pid, digest(token), data.model_dump_json()),
        )
        .rowcount
    ):
        raise HTTPException(409, "Already published")
    return {"token": token}


@router.post("/projects/{pid}/close")
def close(pid: str, owner: Owner) -> dict[str, bool]:
    owned(owner, pid)
    setup()
    if cloud.enabled():
        cloud.request(
            "surveys",
            "PATCH",
            params={"project_id": "eq." + pid},
            data={"active": False},
        )
        return {"closed": True}
    db().execute("update survey set active=0 where pid=?", (pid,))
    return {"closed": True}


@router.get("/projects/{pid}/live")
def live(pid: str, owner: Owner) -> dict[str, Any]:
    owned(owner, pid)
    setup()
    if cloud.enabled():
        rows = cloud.request(
            "surveys", params={"project_id": "eq." + pid, "select": "payload,active"}
        )
        if not rows:
            return {"state": "draft"}
        row = ("", json.dumps(rows[0]["payload"]), rows[0]["active"])
        answers = [
            r["payload"]["answers"]
            for r in cloud.request(
                "survey_responses",
                params={"project_id": "eq." + pid, "select": "payload"},
            )
        ]
    else:
        row = (
            db()
            .execute("select hash,questions,active from survey where pid=?", (pid,))
            .fetchone()
        )
        if not row:
            return {"state": "draft"}
        answers = [
            json.loads(x[0])
            for x in db().execute(
                "select answers from responses where hash=?", (row[0],)
            )
        ]
    return {
        "state": "open" if row[2] else "closed",
        "total": len(answers),
        "rows": [
            {
                "question": q,
                "prediction": (json.loads(row[1])["predictions"] or ["Unsure"] * 10)[i],
                "counts": {
                    k: sum(a[i] == k for a in answers) for k in ["Yes", "No", "Unsure"]
                },
            }
            for i, q in enumerate(json.loads(row[1])["questions"])
        ],
    }


@router.post("/public/questions")
def public(link: Link) -> dict[str, Any]:
    if cloud.enabled():
        return cloud.survey(link.token)
    setup()
    row = (
        db()
        .execute(
            "select questions from survey where hash=? and active=1",
            (digest(link.token),),
        )
        .fetchone()
    )
    if not row:
        raise HTTPException(404, "Survey closed or unavailable")
    return {"questions": json.loads(row[0])["questions"]}


@router.post("/public/respond")
def submit(data: Response) -> dict[str, bool]:
    questions = public(data)["questions"]
    if len(questions) != len(data.answers):
        raise HTTPException(422, "Answer all questions")
    if cloud.enabled():
        return cloud.survey(
            data.token, answers=data.answers, consent=data.consent, retry_key=data.key
        )
    h = digest(data.token)
    c = db()
    c.execute("begin immediate")
    try:
        if not c.execute(
            "select 1 from survey where hash=? and active=1", (h,)
        ).fetchone():
            raise HTTPException(409, "Closed")
        if (
            c.execute(
                "select count(*) from responses where hash=? and at>?",
                (h, time.time() - 60),
            ).fetchone()[0]
            >= 60
        ):
            raise HTTPException(429, "Retry later")
        c.execute(
            "insert or ignore into responses values(?,?,?,?)",
            (h, data.key, json.dumps(data.answers), time.time()),
        )
        c.commit()
    finally:
        c.close()
    return {"saved": True}
