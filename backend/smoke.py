"""Manual live smoke, one small request per workflow using synthetic inputs."""

from fastapi import HTTPException

from app.ai.provider import generate, mode
from app.ai.workflows.research import research
from app.api.v1.groups import Discussion, Risks
from app.api.v1.interviews import Batch, Reply
from app.api.v1.sites import Reaction

if mode() != "live":
    raise SystemExit("Select live mode explicitly.")
sample = {
    "title": "Campus check-in",
    "problem": "Queues at student events",
    "audience": "organizers",
    "goal": "Find price",
    "path": "Pricing link opened, price below three screens",
}
from pydantic import BaseModel

schema: type[BaseModel]
cases: list[tuple[str, type[BaseModel], str]] = [
    ("research", Reply, ""),
    ("personas", Batch, "Generate 3 distinct roles"),
    ("interview", Reply, "As a coordinator, would you switch?"),
    (
        "focus",
        Discussion,
        "Six brief lines from organizer, payer and staff, two rounds",
    ),
    ("kill", Risks, "List two risks and tests. No known competitors"),
    ("walk", Reaction, "Simulate a reaction to this path"),
]
for label, schema, prompt in cases:
    try:
        meta = (
            research(sample, "")["run"]
            if label == "research"
            else generate(schema, prompt, sample, {})[1]
        )
        print(label, meta["model"], meta["usage"])
    except HTTPException as e:
        print(label, e.status_code, e.detail)
