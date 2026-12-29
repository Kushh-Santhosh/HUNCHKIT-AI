"""Local demo persistence with owner-scoped reads and writes."""

import json
import os
import sqlite3
from typing import Any

from fastapi import HTTPException


def db() -> sqlite3.Connection:
    c = sqlite3.connect(os.environ["HUNCHKIT_DB"], isolation_level=None)
    c.executescript("""
 create table if not exists users(email text primary key,salt blob,digest blob);
 create table if not exists sessions(hash text primary key,email text,expires real);
 create table if not exists projects(id text primary key,owner text,data text);
 """)
    return c


def owned(owner: str, pid: str) -> dict[str, Any]:
    row = (
        db()
        .execute("select data from projects where owner=? and id=?", (owner, pid))
        .fetchone()
    )
    if not row:
        raise HTTPException(404, "Project not found")
    return dict(json.loads(row[0]))


def save(owner: str, p: dict[str, Any]) -> None:
    db().execute(
        "insert into projects values(?,?,?) on conflict(id) do update set data=excluded.data where owner=excluded.owner",
        (p["id"], owner, json.dumps(p)),
    )
