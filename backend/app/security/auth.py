"""Verify an opaque local session or a Supabase access token."""

import hashlib
import hmac
import secrets
import sqlite3
import time

import httpx
from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import BaseModel, EmailStr, Field

from app.repositories import cloud
from app.repositories.projects import db

router = APIRouter()


class Credentials(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


def digest(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def remote(
    path: str, token: str = "", credentials: Credentials | None = None
) -> dict[str, str]:
    url, key = cloud.credentials()
    try:
        response = httpx.request(
            "POST" if credentials or path == "logout" else "GET",
            url + "/auth/v1/" + path,
            headers={
                "apikey": key,
                "Authorization": "Bearer " + token,
            }
            if token
            else {"apikey": key},
            json=credentials.model_dump() if credentials else None,
            timeout=6,
        )
        response.raise_for_status()
        return dict(response.json()) if response.content else {}
    except (httpx.HTTPError, KeyError, ValueError):
        raise HTTPException(
            401, "Check credentials and development auth configuration"
        ) from None


def local() -> bool:
    return not cloud.enabled()


async def user(request: Request) -> str:
    token = request.cookies.get("hk", "")
    if token:
        if not local():
            from starlette.concurrency import run_in_threadpool

            verified = await run_in_threadpool(remote, "user", token)
            cloud.session.set(token)
            return verified["id"]
        row = (
            db()
            .execute(
                "select email from sessions where hash=? and expires>?",
                (digest(token), time.time()),
            )
            .fetchone()
        )
        if row:
            return str(row[0])
    raise HTTPException(401, "Sign in again")


@router.post("/auth/{action}")
def auth(
    action: str, request: Request, response: Response, body: Credentials | None = None
) -> dict[str, bool]:
    if action == "logout":
        old = request.cookies.get("hk", "")
        if local():
            db().execute("delete from sessions where hash=?", (digest(old),))
        elif old:
            remote("logout", old)
        response.delete_cookie("hk")
        return {"ok": True}
    if action not in ("signup", "login") or not body:
        raise HTTPException(400, "Check account details")
    if local():
        c = db()
        email = body.email.lower()
        row = c.execute(
            "select salt,digest from users where email=?", (email,)
        ).fetchone()
        salt = row[0] if row else secrets.token_bytes(16)
        key = hashlib.scrypt(body.password.encode(), salt=salt, n=16384, r=8, p=1)
        if action == "signup":
            try:
                c.execute("insert into users values(?,?,?)", (email, salt, key))
            except sqlite3.IntegrityError:
                raise HTTPException(409, "Try signing in") from None
        elif not row or not hmac.compare_digest(key, row[1]):
            raise HTTPException(401, "Check email and password")
        token = secrets.token_urlsafe(32)
        c.execute(
            "insert into sessions values(?,?,?)",
            (digest(token), email, time.time() + 3600),
        )
    else:
        token = remote(
            "signup" if action == "signup" else "token?grant_type=password",
            credentials=body,
        ).get("access_token", "")
        if not token:
            raise HTTPException(403, "Confirm your email before signing in")
    response.set_cookie(
        "hk",
        token,
        httponly=True,
        samesite="strict",
        secure=request.url.scheme == "https",
        max_age=3600,
    )
    return {"ok": True}
