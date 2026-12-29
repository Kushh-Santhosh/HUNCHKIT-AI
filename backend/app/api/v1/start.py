"""Start a session-owned website assessment without requiring signup."""

import http.client
import json
import secrets
import subprocess
import tempfile
import time
from pathlib import Path
from typing import Any, Literal
from urllib.parse import urlsplit
from uuid import uuid4

import httpx
from bs4 import BeautifulSoup
from fastapi import APIRouter, BackgroundTasks, HTTPException, Request, Response
from pydantic import BaseModel, Field

from app.ai.provider import mode
from app.ai.workflows.journey import decide, infer, profiles
from app.api.v1.sites import lock
from app.repositories import cloud
from app.repositories.projects import db, save
from app.security.auth import digest, local, user
from app.sitetest.public import collect, safe

router = APIRouter()
ROOT = Path(__file__).resolve().parents[4]
DEMO = "http://localhost:4179"


class Start(BaseModel):
    url: str = Field(min_length=1, max_length=1500)
    description: str = Field("", max_length=500)
    permission: Literal[True]


def fixture() -> list[dict[str, Any]]:
    docs = []
    for name in ("index.html", "pricing.html", "signup.html"):
        soup = BeautifulSoup((ROOT / "demo-site" / name).read_text(), "html.parser")
        docs.append(
            {
                "url": name,
                "text": soup.get_text(" ", strip=True),
                "links": {"pricing.html": "Pricing"} if name == "index.html" else {},
            }
        )
    return docs


def technical(docs: list[dict[str, Any]], demo: bool) -> dict[str, Any]:
    with tempfile.TemporaryDirectory(
        dir=ROOT / ".local" if (ROOT / ".local").exists() else ROOT
    ) as folder:
        file = Path(folder) / "pages.json"
        progress = Path(folder) / "progress"
        args = ["node", "scan.mjs", "0", "Find price", str(progress)]
        if not demo:
            file.write_text(json.dumps(docs))
            args = [
                "node",
                "public-scan.mjs",
                str(file),
                str(progress),
                "0",
                "Find price",
            ]
        result = json.loads(
            subprocess.run(
                args, cwd=ROOT / "frontend", capture_output=True, timeout=40, check=True
            ).stdout
        )
        result["issues"].sort(
            key=lambda item: ["Blocker", "Major", "Minor", "Polish"].index(
                item["severity"]
            )
        )
        result["walks"] = []
        return dict(result)


def run(owner: str, p: dict[str, Any]) -> None:
    def stage(value: str) -> None:
        p["stage"] = value
        save(owner, p)

    try:
        demo = p["url"] == DEMO
        docs = fixture() if demo else collect(p["url"])
        stage("Identifying the product and three customers")
        try:
            batch, meta = infer(p["problem"], docs)
            p.update(
                people=profiles(batch, p["url"]),
                solution=batch.product,
                audience=batch.customers,
                analysis=meta,
            )
        except HTTPException as exc:
            p["failure"] = exc.detail
        stage("Checking mobile and desktop pages")
        scan = technical(docs, demo)
        p["scan"] = scan
        if p.get("failure"):
            stage("Failed")
            return
        by_url = {d["url"]: d for d in docs if d.get("status", 200) == 200}
        for person in p["people"]:
            current = docs[0]
            seen: list[str] = []
            walk: dict[str, Any] = {
                "name": person["name"],
                "goal": person["goal"],
                "steps": [],
                "outcome": "walking",
            }
            scan["walks"].append(walk)
            stage("Walking through as " + person["name"])
            for n in range(3):
                page = current["url"]
                seen.append(page)
                choices = [
                    (url, label)
                    for url, label in current["links"].items()
                    if url in by_url and url not in seen
                ]
                decision = decide(person, current, choices, seen)
                step = decision.model_dump()
                step.update(
                    page=page,
                    label=choices[decision.choice - 1][1]
                    if decision.action == "open"
                    else "",
                )
                walk["steps"].append(step)
                walk.update(
                    outcome="walking" if decision.action == "open" else decision.action,
                    step=page,
                    thought=decision.reaction,
                )
                stage(f"{person['name']} · step {n + 1}")
                if decision.action != "open":
                    break
                current = by_url[choices[decision.choice - 1][0]]
        stage("Complete")
    except (
        HTTPException,
        http.client.HTTPException,
        OSError,
        ValueError,
        subprocess.SubprocessError,
        KeyError,
        IndexError,
        TypeError,
    ) as exc:
        p["failure"] = (
            exc.detail
            if isinstance(exc, HTTPException)
            else "Could not complete the read-only scan. Check DNS, TLS and Chromium."
        )
        if (
            p.get("scan", {}).get("walks")
            and p["scan"]["walks"][-1]["outcome"] == "walking"
        ):
            p["scan"]["walks"][-1]["outcome"] = "Interrupted"
        stage("Failed")
    finally:
        lock.release()


@router.post("/start")
async def start(
    body: Start, request: Request, response: Response, tasks: BackgroundTasks
) -> dict[str, str]:
    url = (
        body.url.strip().rstrip("/")
        if body.url.strip().rstrip("/") == DEMO
        else body.url.strip()
    )
    if url != DEMO:
        safe(url)
    if request.cookies.get("hk"):
        owner = await user(request)
    elif local():
        owner = "guest:" + str(uuid4())
        token = secrets.token_urlsafe(32)
        db().execute(
            "insert into sessions values(?,?,?)",
            (digest(token), owner, time.time() + 86400),
        )
        response.set_cookie(
            "hk", token, httponly=True, samesite="strict", max_age=86400
        )
    else:
        base, key = cloud.credentials()
        async with httpx.AsyncClient(timeout=10, trust_env=False) as client:
            try:
                res = await client.post(
                    base + "/auth/v1/signup", headers={"apikey": key}, json={"data": {}}
                )
                res.raise_for_status()
                token = res.json()["access_token"]
                verified = await client.get(
                    base + "/auth/v1/user",
                    headers={"apikey": key, "Authorization": "Bearer " + token},
                )
                verified.raise_for_status()
                owner = verified.json()["id"]
            except (httpx.HTTPError, KeyError, ValueError, TypeError):
                raise HTTPException(
                    503,
                    "Guest sign-in unavailable. Enable anonymous users in development Supabase or sign in through Workspace.",
                ) from None
        cloud.session.set(token)
        response.set_cookie(
            "hk",
            token,
            httponly=True,
            samesite="strict",
            secure=request.url.scheme == "https",
            max_age=3600,
        )
    if not lock.acquire(False):
        raise HTTPException(409, "A site test is already running. Please wait.")
    p: dict[str, Any] = {
        "id": str(uuid4()),
        "url": url,
        "title": urlsplit(url).hostname,
        "problem": body.description,
        "solution": "",
        "audience": "",
        "geography": "",
        "business_model": "",
        "archived": False,
        "stage": "Reading public pages",
        "ai_mode": mode(),
        "confirmed_at": time.time(),
    }
    try:
        save(owner, p)
    except Exception:
        lock.release()
        raise
    tasks.add_task(run, owner, p)
    return {"id": p["id"]}
