"""Check target permissions and restricted origins."""

import pytest
from pydantic import ValidationError

from app.api.v1.sites import Target


@pytest.mark.parametrize(
    "url",
    [
        "http://127.0.0.1",
        "http://169.254.169.254",
        "https://example.org/login",
        "http://localhost:4179@evil.org",
    ],
)
def test_guard(url: str) -> None:
    with pytest.raises(ValidationError):
        Target.model_validate(
            {"url": url, "permission": True, "count": 1, "goal": "Join"}
        )


def test_permission() -> None:
    data = {"url": "https://example.org", "count": 1, "goal": "Find price"}
    with pytest.raises(ValidationError):
        Target.model_validate(data)
    assert Target.model_validate({**data, "permission": True}).url == data["url"]


def test_redirect_and_private(monkeypatch: pytest.MonkeyPatch) -> None:
    import socket

    from fastapi import HTTPException

    from app.sitetest.public import addresses, safe

    with pytest.raises(HTTPException):
        safe("https://other.example.org/", "example.org")
    for value in ["127.0.0.1", "10.0.0.2", "169.254.169.254", "::1"]:
        monkeypatch.setattr(
            socket, "getaddrinfo", lambda *a, ip=value, **kw: [(0, 0, 0, 0, (ip, 443))]
        )
        with pytest.raises(HTTPException):
            addresses("example.org")
