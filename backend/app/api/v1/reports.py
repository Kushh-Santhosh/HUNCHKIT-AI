"""Build a private Markdown report from persisted evidence."""

import html
from typing import Any

from fastapi import APIRouter

from app.ai.workflows.insights import insights
from app.api.v1.projects import Owner
from app.api.v1.surveys import live
from app.repositories.projects import owned

router = APIRouter()


def plain(value: str) -> str:
    return html.escape(" ".join(value.split())).replace("[", "\\[").replace("]", "\\]")


@router.get("/projects/{pid}/report")
def report(pid: str, owner: Owner) -> dict[str, Any]:
    p = owned(owner, pid)
    data = insights(p)
    r = p.get("research", {})
    lines = [
        "# " + plain(p["title"]),
        "## Research",
        "Founder source: " + plain(r.get("source") or "None supplied"),
        "Inference / simulated analysis: " + plain(r.get("finding", "No research yet")),
        "## Simulated interviews and discussion",
    ]
    if data["agreement"]:
        lines.append(
            "Identical responses detected. Test with real people before trusting agreement."
        )
    for citation in r.get("citations", []):
        lines.append(
            "Web evidence: " + plain(citation["claim"]) + " — " + plain(citation["url"])
        )
    for f in data["findings"]:
        lines.append(
            "Inference: " + f["claim"] + " [Source](#m-" + plain(f["id"]) + ")"
        )
        lines.append("### m-" + plain(f["id"]) + "\n\nSimulated: " + plain(f["quote"]))
    lines.append("## Survey responses")
    survey = live(pid, owner)
    if not survey.get("total"):
        lines.append("No responses yet.")
    else:
        for row in survey["rows"]:
            lines.append(
                plain(row["question"])
                + " — hypothesis: "
                + row["prediction"]
                + "; "
                + ", ".join(
                    f"{k}: {n}/{survey['total']}" for k, n in row["counts"].items()
                )
            )
    lines.extend(
        ["Convenience sample. No proof of demand.", "## Simulated risk review"]
    )
    for risk in p.get("review", {}).get("risks", []):
        lines.append("Inference: " + plain(risk))
    lines.append("## Site test")
    for issue in p.get("scan", {}).get("issues", []):
        lines.append(
            f"Observed · {issue['file']} · {issue['width']}px · {plain(issue['evidence'])}"
        )
    for w in p.get("scan", {}).get("walks", []):
        lines.append("Simulated · " + plain(w["name"]) + " · " + w["outcome"])
    return {**data, "markdown": "\n\n".join(lines)}
