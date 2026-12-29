"""Model-generated URLs alone are never evidence."""

import pytest
from fastapi import HTTPException

from app.ai.web_research import parse_search


def test_citations() -> None:
    url = "https://example.org/study"
    result = {"type": "web_search_result", "url": url}
    citation = {"type": "web_search_result_location", "url": url}
    body = {
        "model": "test",
        "id": "test",
        "content": [
            {"type": "web_search_tool_result", "content": [result]},
            {"type": "text", "text": "A finding", "citations": [citation]},
            {"type": "text", "text": "SEGMENT: A\nSEGMENT: B"},
        ],
    }
    assert parse_search(body)["citations"][0]["url"] == url
    citation["url"] = "https://example.org/invented"
    with pytest.raises(HTTPException):
        parse_search(body)
