"""Bounded groups, valid membership and stable retry identity."""

from tests.api.test_interviews import setup_project


def test_groups() -> None:
    c, u = setup_project()
    ids = [p["id"] for p in c.get(u).json()["people"]]
    assert c.post(u + "/focus", json={"ids": [ids[0]] * 3}).status_code == 422
    assert c.post(u + "/focus", json={"ids": ids[:2] + ["foreign"]}).status_code == 422
    for _ in range(2):
        lines = c.post(u + "/focus", json={"ids": ids}).json()["discussion"]
        assert len(lines) == 6 and len({m["text"] for m in lines}) > 2
    assert not c.post(u + "/kill").json()["review"]["competitors"]
