from app import app
from features import age_band
from evaluate_data import PERSON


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
