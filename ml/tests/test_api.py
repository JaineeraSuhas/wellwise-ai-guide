import io

import pytest

import app as server
import gemini
from app import app
from features import age_band
from evaluate_data import PERSON


@pytest.fixture(autouse=True)
def fresh_limits():
    server._HITS.clear()


def post(path, data):
    return app.test_client().post(path, json=data)


def test_age_bands():
    assert [age_band(a) for a in (18, 24, 25, 29, 30, 79, 80, 100)] == [1, 1, 2, 2, 3, 12, 13, 13]


def test_assess():
    res = post("/api/assess", PERSON)
    assert res.status_code == 200
    assert 0 <= res.json["risk_percent"] <= 100
    assert res.json["bmi"] == 31


def test_healthier_person_scores_lower():
    healthy = PERSON | {"age_years": 22, "weight_kg": 62, "HighBP": 0, "HighChol": 0,
                        "GenHlth": 1, "PhysActivity": 1}
    assert post("/api/assess", healthy).json["risk_percent"] < post("/api/assess", PERSON).json["risk_percent"]


def test_bad_input():
    for body in ({}, [1], PERSON | {"height_cm": 5}, PERSON | {"Sex": "x"}):
        assert post("/api/assess", body).status_code == 400
    for body in ({}, {"question": "a"}, {"question": 5}, [1]):
        assert post("/api/ask", body).status_code == 400


def test_ask_returns_sources(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    res = post("/api/ask", {"question": "What are symptoms of dengue?"})
    assert res.json["answer"] is None
    assert res.json["sources"][0]["url"].startswith("https://www.who.int/")


def test_urgent_warning():
    assert post("/api/ask", {"question": "I have chest pain"}).json["urgent"]


def test_follow_up_uses_history(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    res = post("/api/ask", {"question": "how to prevent it?",
                            "history": [{"role": "user", "text": "What is malaria?"}, "junk"]})
    assert res.json["sources"][0]["topic"] == "Malaria"


def scan(data):
    return app.test_client().post("/api/scan", data={"image": (io.BytesIO(data), "x.jpg")})


def test_scan(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    assert scan(b"\xff\xd8\xffdata").status_code == 503
    monkeypatch.setenv("GEMINI_API_KEY", "test")
    monkeypatch.setattr(gemini, "generate", lambda parts, history=(): "a small red patch")
    assert scan(b"not an image").status_code == 400
    assert scan(b"\xff\xd8\xffdata").json["analysis"] == "a small red patch"


def test_answer_uses_gemini(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "test")
    monkeypatch.setattr(gemini, "generate", lambda parts, history=(): "Under 5 g a day [1]")
    assert post("/api/ask", {"question": "How much salt per day?"}).json["answer"] == "Under 5 g a day [1]"


def test_rate_limit(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    client = app.test_client()
    codes = [client.post("/api/ask", json={}, headers={"X-Forwarded-For": "9.9.9.9"}).status_code for _ in range(21)]
    assert codes[-1] == 429


def test_other_language_is_translated_then_answered(monkeypatch):
    prompts = []

    def fake(parts, history=()):
        prompts.append(parts[0]["text"])
        return "I have chest pain" if parts[0]["text"].startswith("Translate") else "उत्तर"

    monkeypatch.setenv("GEMINI_API_KEY", "test")
    monkeypatch.setattr(gemini, "generate", fake)
    res = post("/api/ask", {"question": "मेरे सीने में दर्द है", "language": "hi"})
    assert res.json["answer"] == "उत्तर"
    assert "112" in res.json["urgent"]
    assert "Write the answer in Hindi" in prompts[-1]


def test_unknown_language_falls_back_to_english():
    assert post("/api/ask", {"question": "What is malaria?", "language": "xx"}).status_code == 200
