"""Evidence remains attributable even when answers match."""

from app.ai.workflows.insights import insights
from tests.api.test_interviews import setup_project


def test_agreement() -> None:
    msg = {"question": "Price?", "reply": "Too costly", "id": "m"}
    result = insights({"chats": {"a": [msg], "b": [msg]}})
    assert result["agreement"] and result["findings"][0]["id"] == "a-m"


def test_no_evidence() -> None:
    c, u = setup_project()
    text = c.get(u + "/report").json()["markdown"]
    assert "No responses yet" in text and "%" not in text
