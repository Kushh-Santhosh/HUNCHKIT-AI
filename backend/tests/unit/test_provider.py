"""Missing configuration must never yield demo data."""

from pathlib import Path

import pytest
from fastapi import HTTPException

from app.ai import provider
from app.api.v1.interviews import Reply


def test_no_fallback(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("LLM_MODE", "live")
    monkeypatch.setattr(provider, "ENV", tmp_path / "missing")
    with pytest.raises(HTTPException) as e:
        provider.generate(Reply, "", {}, {"reply": "fixture"})
    assert e.value.status_code == 503
