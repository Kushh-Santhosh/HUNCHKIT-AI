"""Retries must not duplicate answers."""

from fastapi.testclient import TestClient

from app.main import app


def setup_project() -> tuple[TestClient, str]:
    c = TestClient(app)
    c.post(
        "/api/v1/auth/signup",
        json={"email": "demo@example.org", "password": "test-only"},
    )
    url = (
        "/api/v1/projects/"
        + c.post("/api/v1/projects", json={"title": "Meet"}).json()["id"]
    )
    c.post(url + "/research", json={"source": ""})
    c.post(url + "/personas", json={})
    return c, url


def test_retry() -> None:
    c, u = setup_project()
    people = c.get(u).json()["people"]
    assert len(people) == 3
    for person in people[:2]:
        for _ in range(2):
            result = c.post(
                u + "/interviews",
                json={
                    "person": person["id"],
                    "key": "same",
                    "text": "Would you switch?",
                },
            ).json()
    chats = list(result["chats"].values())
    assert len(chats[0]) == 1 and chats[0] != chats[1]
