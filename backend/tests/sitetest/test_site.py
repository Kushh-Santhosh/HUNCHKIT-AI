"""Only the offline fixture is accepted."""

import pytest
from pydantic import ValidationError

from app.api.v1.sites import Target


@pytest.mark.parametrize(
    "url",
    [
        "http://127.0.0.1",
        "http://169.254.169.254",
        "https://example.org",
        "http://localhost:4179@evil.org",
    ],
)
def test_guard(url: str) -> None:
    with pytest.raises(ValidationError):
        Target.model_validate(
            {"url": url, "permission": True, "count": 1, "goal": "Join"}
        )
