"""Search over the WHO passages: keywords (TF-IDF), meaning (embeddings) or both."""
import hashlib
import json
import os
import re
from pathlib import Path

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import linear_kernel

ROOT = Path(__file__).parent
PASSAGES = json.loads((ROOT / "knowledge" / "passages.json").read_text(encoding="utf-8"))
MODEL_NAME = "BAAI/bge-small-en-v1.5"
MODEL_DIR = ROOT / "models"

# the topic and section are repeated in the keyword index so that they weigh more than body text
_TEXTS = [f"{p['topic']}. {p['section']}. {p['text']}" for p in PASSAGES]
_VECTORIZER = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), sublinear_tf=True)
_MATRIX = _VECTORIZER.fit_transform(f"{p['topic']} {p['topic']} {p['section']} {p['text']}" for p in PASSAGES)
_GENERAL = {"and", "diseases", "disorders", "healthy", "mental", "severe", "physical"}
TOPIC_WORDS = {p["topic"]: set(p["topic"].lower().split()) - _GENERAL for p in PASSAGES}


def keyword_scores(question):
    scores = linear_kernel(_VECTORIZER.transform([question]), _MATRIX)[0]
    words = set(re.findall(r"[a-z]+", question.lower()))
    for i, passage in enumerate(PASSAGES):
        if words & TOPIC_WORDS[passage["topic"]]:
            scores[i] *= 2  # passages from a fact sheet that the question names
    return scores


def _load_embeddings():
    """Return (model, passage vectors), or None if the library or model is unavailable."""
    if os.getenv("SEARCH") == "keywords":
        return None
    try:
        from fastembed import TextEmbedding
        model = TextEmbedding(MODEL_NAME, cache_dir=str(MODEL_DIR), threads=2)
        cache = ROOT / "knowledge" / "embeddings.npz"
        stamp = hashlib.sha256((MODEL_NAME + "".join(_TEXTS)).encode()).hexdigest()
        if cache.exists():
            saved = np.load(cache)
            if str(saved["stamp"]) == stamp:
                return model, saved["vectors"]
        vectors = np.array(list(model.passage_embed(_TEXTS, batch_size=16)), np.float32)
        np.savez_compressed(cache, vectors=vectors, stamp=stamp)
        return model, vectors
    except Exception as err:  # keyword search still works
        print("Embedding search unavailable:", err)
        return None


EMBEDDINGS = _load_embeddings()


def meaning_scores(question):
    model, vectors = EMBEDDINGS
    query = next(iter(model.query_embed(question)))
    return vectors @ (query / np.linalg.norm(query))


# Chosen on the DEV questions: embeddings alone did best there, and adding keywords did not help.
KEYWORD_WEIGHT = 0.3
MINIMUM = {"keywords": 0.05, "embeddings": 0.57, "hybrid": 0.65}


def default_method():
    return "embeddings" if EMBEDDINGS else "keywords"


def search(question, k=3, method=None, weight=KEYWORD_WEIGHT, minimum=None):
    method = method or default_method()
    if method == "keywords":
        scores = keyword_scores(question)
    elif method == "embeddings":
        scores = meaning_scores(question)
    else:
        scores = meaning_scores(question) + weight * keyword_scores(question)
    floor = MINIMUM[method] if minimum is None else minimum
    best = np.argsort(scores)[::-1][:k]
    return [PASSAGES[i] | {"score": round(float(scores[i]), 3)} for i in best if scores[i] >= floor]
