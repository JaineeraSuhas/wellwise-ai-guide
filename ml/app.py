"""HealthFit AI API: diabetes-risk estimate and source-backed health answers."""
import base64
import os
import time
from collections import defaultdict, deque
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory
from werkzeug.exceptions import HTTPException

def load_env():
    """Read KEY=value lines from ml/.env, which is never committed."""
    path = Path(__file__).parent / ".env"
    if path.exists():
        for line in path.read_text(encoding="utf-8-sig").splitlines():
            key, sep, value = line.partition("=")
            if sep and not key.strip().startswith("#"):
                os.environ.setdefault(key.strip(), value.strip().strip("\"'"))


load_env()

import gemini
import rag
from features import FEATURES, age_band
from risk_model import RiskModel

MODEL = RiskModel()
DISCLAIMER = ("An educational estimate from a 2015 US survey, not a diagnosis. "
              "Ask a doctor about your results.")
DIST = Path(__file__).resolve().parents[1] / "dist"  # the built website
app = Flask(__name__, static_folder=None)
app.config["MAX_CONTENT_LENGTH"] = 6 * 1024 * 1024
# requests allowed per minute from one address
LIMITS = {"/api/assess": 30, "/api/ask": 20, "/api/scan": 5}
_HITS = defaultdict(deque)


@app.before_request
def rate_limit():
    limit = LIMITS.get(request.path)
    if not limit or request.method != "POST":
        return None
    # behind a proxy the last forwarded address is the one the proxy saw
    address = request.headers.get("X-Forwarded-For", request.remote_addr or "").split(",")[-1].strip()
    hits, now = _HITS[(address, request.path)], time.monotonic()
    while hits and now - hits[0] > 60:
        hits.popleft()
    if len(hits) >= limit:
        return jsonify(error="Too many requests. Wait a minute and try again."), 429
    hits.append(now)
    return None


@app.after_request
def headers(response):
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


@app.errorhandler(HTTPException)
def http_error(err):
    message = "The upload is too large." if err.code == 413 else err.description
    return jsonify(error=message), err.code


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
    return jsonify(ok=True, passages=len(rag.PASSAGES), ai=gemini.enabled())


@app.post("/api/assess")
def assess():
    try:
        values = read_inputs(request.get_json(silent=True))
    except ValueError as err:
        return jsonify(error=str(err)), 400
    p = MODEL.predict(values)
    return jsonify(risk_percent=round(p * 100, 1), bmi=values["BMI"], flagged=p >= MODEL.threshold,
                   what_if=what_if(values, p), disclaimer=DISCLAIMER)


def language(code):
    return code if code in rag.LANGUAGES else "en"


@app.post("/api/ask")
def ask():
    data = request.get_json(silent=True)
    question = data.get("question") if isinstance(data, dict) else None
    if not isinstance(question, str) or not 3 <= len(question.strip()) <= 500:
        return jsonify(error="send a question of 3 to 500 characters"), 400
    history = data.get("history")
    history = [(t["role"], t["text"][:1500]) for t in (history if isinstance(history, list) else [])[-6:]
               if isinstance(t, dict) and t.get("role") in ("user", "assistant") and isinstance(t.get("text"), str)]
    return jsonify(rag.ask(question.strip(), history, language(data.get("language"))))


def image_type(data):
    """Trust the file's first bytes, not its name."""
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    return None


@app.post("/api/scan")
def scan():
    """Describe a photo. The image is sent to Gemini and is not stored here."""
    if not gemini.enabled():
        return jsonify(error="Photo scanning is not set up on this server."), 503
    upload = request.files.get("image")
    data = upload.read() if upload else b""
    kind = image_type(data)
    if not kind:
        return jsonify(error="Choose a JPG, PNG or WebP photo."), 400
    note = request.form.get("note", "")[:200]
    prompt = ("Describe what is visible in this health-related photo, what to watch for and when to see a doctor. "
              "Do not name a diagnosis as certain. Say so if the photo is unclear or not health related. "
              f"Write in {rag.LANGUAGES[language(request.form.get('language'))]}. "
              f"The person's note: {note or 'none'}")
    try:
        text = gemini.generate([{"text": prompt},
                                {"inline_data": {"mime_type": kind, "data": base64.b64encode(data).decode()}}])
    except gemini.GeminiError as err:
        return jsonify(error=str(err)), 502
    return jsonify(analysis=text, disclaimer="An AI description can be wrong. It is not a diagnosis.")


@app.get("/")
@app.get("/<path:path>")
def website(path=""):
    if path.startswith("api/"):
        return jsonify(error="Not found"), 404
    if path and (DIST / path).is_file():
        return send_from_directory(DIST, path)
    if not (DIST / "index.html").is_file():
        return jsonify(error="Website not built. Run: npm run build"), 404
    return send_from_directory(DIST, "index.html")


if __name__ == "__main__":
    app.run(port=int(os.getenv("PORT", "5000")))
