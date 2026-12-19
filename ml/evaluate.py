"""Measure search quality, speed and memory, and API speed. Run after train.py."""
import json
import os
import subprocess
import sys
import time
from pathlib import Path

import numpy as np

import app as server
import retrieval
from eval_questions import OFF_TOPIC_TEST, TEST
from evaluate_data import PERSON


def quality(method):
    ranks, times = [], []
    for question, topic in TEST.items():
        found = retrieval.search(question, k=len(retrieval.PASSAGES), method=method, minimum=-1)
        ranks.append(next(i for i, p in enumerate(found, 1) if p["topic"] == topic))
        start = time.perf_counter()
        retrieval.search(question, method=method)
        times.append(time.perf_counter() - start)
    r = np.array(ranks)
    return {"top1": round(float(np.mean(r == 1)), 3), "top3": round(float(np.mean(r <= 3)), 3),
            "mrr": round(float(np.mean(1 / r)), 3), "median_ms": round(float(np.median(times)) * 1000, 2),
            "answered": sum(bool(retrieval.search(q, method=method)) for q in TEST),
            "off_topic_rejected": sum(not retrieval.search(q, method=method) for q in OFF_TOPIC_TEST)}


def memory_mb(mode):
    """Peak memory of a fresh process that loads the app and answers one question."""
    code = ("import psutil, app; app.app.test_client().post('/api/ask', json={'question': 'What is malaria?'});"
            "m = psutil.Process().memory_info(); print(round(getattr(m, 'peak_wset', m.rss) / 2**20))")
    out = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, timeout=90,
                         env=os.environ | {"SEARCH": mode, "GEMINI_API_KEY": ""})
    return int(out.stdout.split()[-1])


def median_ms(path, body):
    client, times = server.app.test_client(), []
    for _ in range(100):
        server._HITS.clear()  # measure the work, not the rate limit
        start = time.perf_counter()
        response = client.post(path, json=body)
        times.append(time.perf_counter() - start)
        assert response.status_code == 200, response.status_code
    return round(float(np.median(times)) * 1000, 2)


if __name__ == "__main__":
    os.environ.pop("GEMINI_API_KEY", None)  # measure without calling Gemini
    assert retrieval.EMBEDDINGS, "install fastembed to compare the methods"
    result = {
        "passages": len(retrieval.PASSAGES), "test_questions": len(TEST), "off_topic_questions": len(OFF_TOPIC_TEST),
        "methods": {m: quality(m) for m in ("keywords", "embeddings", "hybrid")},
        "peak_memory_mb": {"keywords": memory_mb("keywords"), "embeddings": memory_mb("")},
        "assess_median_ms": median_ms("/api/assess", PERSON),
        "ask_median_ms_without_llm": median_ms("/api/ask", {"question": "How much salt per day?"}),
    }
    (Path(__file__).parent / "model" / "evaluation.json").write_text(json.dumps(result, indent=2))
    print(json.dumps(result, indent=2))
