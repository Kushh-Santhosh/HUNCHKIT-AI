"""HunchKit process liveness endpoint."""

from typing import Literal

from fastapi import FastAPI
from pydantic import BaseModel

from app.api.v1.groups import router as groups
from app.api.v1.interviews import router as interviews
from app.api.v1.projects import router as projects
from app.api.v1.reports import router as reports
from app.api.v1.research import router as research
from app.api.v1.sites import router as sites
from app.api.v1.start import router as start
from app.api.v1.surveys import router as surveys
from app.security.auth import router as auth

app = FastAPI(title="HunchKit")


class Health(BaseModel):
    status: Literal["ok"]


@app.get("/health")
def health() -> Health:
    return Health(status="ok")


app.include_router(start, prefix="/api/v1")
app.include_router(auth, prefix="/api/v1")
app.include_router(projects, prefix="/api/v1")
app.include_router(research, prefix="/api/v1")
app.include_router(interviews, prefix="/api/v1")
app.include_router(sites, prefix="/api/v1")
app.include_router(surveys, prefix="/api/v1")
app.include_router(groups, prefix="/api/v1")
app.include_router(reports, prefix="/api/v1")


@app.get("/api/v1/mode")
def ai_mode() -> dict[str, str]:
    from app.ai.provider import mode

    return {"mode": mode()}
