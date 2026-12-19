"""Retrieval over WHO fact-sheet passages (TF-IDF), plus an optional Gemini answer."""
import json
import os
import urllib.request
from pathlib import Path

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import linear_kernel

PASSAGES = json.loads((Path(__file__).parent / "knowledge" / "passages.json").read_text(encoding="utf-8"))
# the topic and section are repeated so that they weigh more than body text
_VECTORIZER = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), sublinear_tf=True)
_MATRIX = _VECTORIZER.fit_transform(f"{p['topic']} {p['topic']} {p['section']} {p['text']}" for p in PASSAGES)

URGENT = ("chest pain", "can't breathe", "cannot breathe", "trouble breathing", "suicide", "kill myself",
          "unconscious", "having a stroke", "heavy bleeding", "seizure")
URGENT_TEXT = "This may be an emergency. Call your local emergency number (112 in India) now."


def search(question, k=3, minimum=0.05):
    scores = linear_kernel(_VECTORIZER.transform([question]), _MATRIX)[0]
    best = scores.argsort()[::-1][:k]
    return [PASSAGES[i] | {"score": round(float(scores[i]), 3)} for i in best if scores[i] >= minimum]


def generate(question, found):
    """Gemini answer grounded in the passages, or None when no key is set or the call fails."""
    key = os.getenv("GEMINI_API_KEY")
    if not key or not found:
        return None
    sources = "\n\n".join(f"[{i}] {p['topic']} - {p['section']}: {p['text']}" for i, p in enumerate(found, 1))
    prompt = ("Answer the question using only the numbered sources, and cite them like [1]. "
              "If they do not answer it, say so. Do not diagnose or give medicine doses.\n\n"
              f"{sources}\n\nQuestion: {question}")
    model = os.getenv("GEMINI_MODEL", "gemini-flash-latest")
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        data=json.dumps({"contents": [{"parts": [{"text": prompt}]}]}).encode(),
        headers={"Content-Type": "application/json", "x-goog-api-key": key})
    try:
        with urllib.request.urlopen(req, timeout=20) as res:
            return json.load(res)["candidates"][0]["content"]["parts"][0]["text"]
    except Exception as err:  # the passages are still returned
        print("Gemini call failed:", err)
        return None


def ask(question):
    found = search(question)
    return {"urgent": URGENT_TEXT if any(w in question.lower() for w in URGENT) else None,
            "answer": generate(question, found), "sources": found}
