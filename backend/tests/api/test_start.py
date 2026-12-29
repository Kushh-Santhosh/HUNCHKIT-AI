"""Guest access is scoped and errors never manufacture AI responses."""

from pathlib import Path
from typing import Any

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from app.ai import provider
from app.ai.workflows.journey import decide
from app.api.v1 import start
from app.main import app
from app.sitetest.public import safe


def test_guest(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> None:
    def technical(*args: Any) -> dict[str, Any]:
        return {"issues": [], "walks": [], "pages": []}

    monkeypatch.setattr(start, "technical", technical)
    a, b = TestClient(app), TestClient(app)
    data = {"url": start.DEMO, "permission": True}
    assert (
        a.post("/api/v1/start", json={**data, "permission": False}).status_code == 422
    )

    def launch() -> str:
        return "/api/v1/projects/" + str(
            a.post("/api/v1/start", json=data).json()["id"]
        )

    url = launch()
    assert b.get(url).status_code == 401
    other = b.post("/api/v1/start", json=data)
    assert other.is_success and b.get(url).status_code == 404
    result = a.get(url).json()
    assert result["stage"] == "Complete" and len(result["people"]) == 3
    assert all(len(w["steps"]) == 2 for w in result["scan"]["walks"])
    monkeypatch.setattr(provider, "ENV", tmp_path / "absent")
    monkeypatch.setenv("LLM_MODE", "live")
    failed = a.get(launch()).json()
    assert failed["stage"] == "Failed" and "ANTHROPIC_API_KEY" in failed["failure"]
    assert "people" not in failed and not failed["scan"]["walks"]


def test_decision() -> None:
    person = {"name": "Test", "goal": "Read prices", "objection": "Time"}
    assert decide(person, {}, [], []).action == "stuck"


@pytest.mark.parametrize(
    "url",
    [
        "https://localhost",
        "http://localhost:8000",
        "https://example.org/checkout",
        "https://example.org/sign-in",
        "https://example.org/password",
        "https://example.org/%6cogin",
        "https://127.0.0.1",
    ],
)
def test_read_only(url: str) -> None:
    with pytest.raises(HTTPException):
        safe(url)
