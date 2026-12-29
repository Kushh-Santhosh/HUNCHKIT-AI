"""Link conservative hypotheses to exact transcript evidence."""

from collections import defaultdict
from typing import Any


def insights(p: dict[str, Any]) -> dict[str, Any]:
    rows = []
    groups: dict[str, dict[str, str]] = defaultdict(dict)
    for uid, chat in p.get("chats", {}).items():
        for m in chat:
            groups[m["question"].casefold().strip()][uid] = (
                m["reply"].casefold().strip()
            )
            rows.append((uid + "-" + m["id"], m["reply"]))
    for m in p.get("discussion", []):
        rows.append((m["id"], m["text"]))
        groups["panel round " + str((int(m["id"].split("-")[-1]) - 1) // 3)][
            m["person"]
        ] = m["text"].casefold().strip()
    findings = []
    for key, quote in rows:
        text = quote.casefold()
        if any(x in text for x in ["budget", "free", "cost", "price"]):
            claim = "Cost may prevent switching. Ask about the last purchase."
        elif any(x in text for x in ["setup", "time", "minutes"]):
            claim = "Setup time may drive adoption. Time a real pilot."
        elif any(x in text for x in ["records", "disruption"]):
            claim = "Migration may disrupt work. Observe a real transfer."
        else:
            claim = "Unclassified concern. Ask for a recent example."
        findings.append({"id": key, "quote": quote, "claim": claim})
    return {
        "findings": findings,
        "agreement": any(
            len(v) >= 2 and len(set(v.values())) == 1 for v in groups.values()
        ),
    }
