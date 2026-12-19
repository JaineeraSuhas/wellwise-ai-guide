"""HealthFit AI API: diabetes-risk estimate and source-backed health answers."""
import os

from flask import Flask, jsonify, request

import rag
from features import FEATURES, age_band
from risk_model import RiskModel

MODEL = RiskModel()
DISCLAIMER = ("An educational estimate from a 2015 US survey, not a diagnosis. "
              "Ask a doctor about your results.")
app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 16 * 1024


@app.after_request
def cors(response):
    response.headers["Access-Control-Allow-Origin"] = os.getenv("ALLOWED_ORIGIN", "*")
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    return response


def read_inputs(data):
    """Turn the form's fields into model inputs; raise ValueError on anything odd."""
    def number(name, low, high):
        try:
            value = float(data[name])
        except (KeyError, TypeError, ValueError):
            raise ValueError(f"{name} is missing or not a number")
        if not low <= value <= high:
            raise ValueError(f"{name} must be between {low} and {high}")
        return value

    if not isinstance(data, dict):
        raise ValueError("send a JSON object")
    height_m = number("height_cm", 120, 230) / 100
    bmi = round(number("weight_kg", 30, 250) / height_m ** 2)
    values = {"BMI": min(max(bmi, 12), 98), "Age": age_band(number("age_years", 18, 110))}
    for name, (low, high) in FEATURES.items():
        if name not in values:
            values[name] = number(name, low, high)
    return values


def what_if(values, now):
    """How the estimate changes if one habit or measure were different."""
    changes = [("PhysActivity", 1, "Being physically active"), ("Veggies", 1, "Eating vegetables daily"),
               ("Fruits", 1, "Eating fruit daily"), ("BMI", 24, "Reaching a BMI of 24")]
    out = []
    for name, better, label in changes:
        if values[name] > better if name == "BMI" else values[name] != better:
            then = MODEL.predict(values | {name: better})
            if now - then >= 0.005:
                out.append({"change": label, "risk_percent": round(then * 100, 1)})
    return sorted(out, key=lambda c: c["risk_percent"])


@app.get("/api/health")
def health():
    return jsonify(ok=True, passages=len(rag.PASSAGES))


@app.post("/api/assess")
def assess():
    try:
        values = read_inputs(request.get_json(silent=True))
    except ValueError as err:
        return jsonify(error=str(err)), 400
    p = MODEL.predict(values)
    return jsonify(risk_percent=round(p * 100, 1), bmi=values["BMI"], flagged=p >= MODEL.threshold,
                   what_if=what_if(values, p), disclaimer=DISCLAIMER)


@app.post("/api/ask")
def ask():
    data = request.get_json(silent=True)
    question = data.get("question") if isinstance(data, dict) else None
    if not isinstance(question, str) or not 3 <= len(question.strip()) <= 500:
        return jsonify(error="send a question of 3 to 500 characters"), 400
    return jsonify(rag.ask(question.strip()))


if __name__ == "__main__":
    app.run(port=int(os.getenv("PORT", "5000")))
