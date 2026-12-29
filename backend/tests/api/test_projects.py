"""Guessed IDs never grant access."""

from fastapi.testclient import TestClient

from app.main import app


def test_isolation() -> None:
    a, b = TestClient(app), TestClient(app)
    url = "/api/v1/projects"
    assert a.get(url).status_code == 401
    for client, name in [(a, "a"), (b, "b")]:
        assert client.post(
            "/api/v1/auth/signup",
            json={"email": name + "@example.org", "password": "test-only"},
        ).is_success
    path = url + "/" + a.post(url, json={"title": "Private"}).json()["id"]
    assert (
        b.get(path).status_code
        == b.patch(path, json={"archived": True}).status_code
        == 404
    )
    assert b.get(url).json() == []
    assert a.patch(path, json={"title": "Renamed"}).json()["title"] == "Renamed"
    assert a.patch(path, json={"archived": True}).json()["archived"]
    a.post("/api/v1/auth/logout")
    assert a.get(path).status_code == 401
