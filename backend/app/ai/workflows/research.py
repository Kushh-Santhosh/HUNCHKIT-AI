"""Citations must point to supplied founder notes."""

from typing import Any

from fastapi import HTTPException
from pydantic import BaseModel, Field

from app.ai.provider import generate, mode


class Research(BaseModel):
    finding: str
    source_ids: list[int]
    unknowns: list[str]
    segments: list[str] = Field(min_length=2, max_length=4)


def research(p: dict[str, Any], source: str) -> dict[str, Any]:
    audience = p.get("audience") or p["title"] + " users"
    problem = p["problem"] or p["title"]
    if not source and mode() == "live":
        from app.ai.web_research import web_research

        return web_research(problem, audience)
    result, meta = generate(
        Research,
        "Identify a finding, unknowns and 2-4 distinct customer segments. Cite only source 1 if supplied.",
        {"problem": problem, "audience": audience, "source": source},
        {
            "finding": source[:320]
            or "Test whether " + problem + " is a recurring problem.",
            "source_ids": [1] if source else [],
            "unknowns": [
                "How often does this happen?",
                "Who pays for the current workaround?",
            ],
            "segments": [
                audience + " managing " + problem + " manually",
                audience + " paying for alternatives",
            ],
        },
    )
    if any(i != 1 or not source for i in result.source_ids):
        raise HTTPException(502, "Invalid citation")
    return {**result.model_dump(), "source": source, "run": meta}
