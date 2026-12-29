"""Development-only PostgREST client using the verified user's JWT."""

import os
from contextvars import ContextVar
from pathlib import Path
from typing import Any

import httpx
from dotenv import dotenv_values
from fastapi import HTTPException

session: ContextVar[str] = ContextVar("access", default="")


def settings() -> dict[str, str | None]:
    path = Path(__file__).resolve().parents[2] / ".env"
    return dotenv_values(path, interpolate=False) if path.is_file() else {}


def enabled() -> bool:
    return (
        os.getenv("HUNCHKIT_LOCAL") != "1"
        and settings().get("PERSISTENCE") == "supabase"
    )


def credentials() -> tuple[str, str]:
    config = settings()
    url = config.get("SUPABASE_URL") or ""
    key = config.get("SUPABASE_PUBLISHABLE_KEY") or ""
    if (
        not enabled()
        or config.get("APP_ENV") != "development"
        or not url.startswith("https://")
        or not url.endswith(".supabase.co")
        or not key
        or "YOUR_" in url
    ):
        raise HTTPException(503, "Check the development Supabase configuration.")
    return url, key


def request(
    path: str,
    method: str = "GET",
    params: dict[str, str] | None = None,
    data: dict[str, Any] | None = None,
    public: bool = False,
) -> Any:
    url, key = credentials()
    headers = {
        "apikey": key,
        "Prefer": "resolution=merge-duplicates,return=representation"
        if path == "projects"
        else "return=representation",
    }
    if not public:
        if not session.get():
            raise HTTPException(401, "Sign in again")
        headers["Authorization"] = "Bearer " + session.get()
    try:
        r = httpx.request(
            method,
            url + "/rest/v1/" + path,
            headers=headers,
            params=params,
            json=data,
            timeout=12,
        )
        if r.status_code == 409:
            raise HTTPException(409, "Already published or changed.")
        r.raise_for_status()
        return r.json()
    except (httpx.HTTPError, ValueError):
        raise HTTPException(
            502, "Development storage request failed. Check access and migrations."
        ) from None


def list_projects(owner: str, pid: str = "") -> list[dict[str, Any]]:
    params = {
        "owner_id": "eq." + owner,
        "select": "id,workspace,title,archived",
        "order": "created_at.desc",
    }
    if pid:
        params["id"] = "eq." + pid
    return [
        {
            **row["workspace"],
            "id": row["id"],
            "title": row["title"],
            "archived": row["archived"],
        }
        for row in request("projects", params=params)
    ]


def survey(token: str, **kwargs: Any) -> dict[str, Any]:
    result = request(
        "rpc/answer_survey", "POST", data={"link": token, **kwargs}, public=True
    )
    if not result:
        raise HTTPException(404, "Survey closed or unavailable")
    if result.get("limited"):
        raise HTTPException(429, "Retry later")
    return dict(result)
