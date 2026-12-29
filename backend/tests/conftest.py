"""Use disposable local accounts only."""

from pathlib import Path

import pytest


@pytest.fixture(autouse=True)
def isolate(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("HUNCHKIT_DB", str(tmp_path / "test.db"))
    monkeypatch.setenv("HUNCHKIT_LOCAL", "1")
    monkeypatch.setenv("LLM_MODE", "mock")
