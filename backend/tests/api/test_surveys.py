"""Public responses require valid consent and a published link."""

from fastapi.testclient import TestClient

from app.main import app
from tests.api.test_interviews import setup_project


def test_public() -> None:
    c, u = setup_project()
    a = TestClient(app)
    link = c.post(u + "/publish", json={"questions": ["Question?"] * 5}).json()
    assert list(a.post("/api/v1/public/questions", json=link).json()) == ["questions"]
    assert a.get(u + "/live").status_code == 401
    path = "/api/v1/public/respond"
    body = {**link, "answers": ["Yes"] * 5, "key": "x" * 18}
    assert a.post(path, json=body).status_code == 422
    body["consent"] = True
    for _ in range(2):
        assert a.post(path, json=body).is_success
    assert c.get(u + "/live").json()["total"] == 1
    c.post(u + "/close")
    assert a.post(path, json=body).status_code == 404
