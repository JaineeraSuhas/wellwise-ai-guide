"""Measure retrieval quality and API speed. Run after train.py."""
import json
import time
from pathlib import Path

import rag
from app import app
from evaluate_data import PERSON as person

# question -> the fact sheet that should be found (worded unlike the page text)
QUESTIONS = {
    "How can I lower my high blood pressure?": "Hypertension",
    "What are the warning signs of high blood sugar?": "Diabetes",
    "How much salt should I eat in a day?": "Healthy diet",
    "How many minutes of exercise do adults need each week?": "Physical activity",
    "What BMI counts as obese?": "Obesity and overweight",
    "What causes heart attacks?": "Cardiovascular diseases",
    "Does smoking harm people around me?": "Tobacco",
    "Is any amount of drinking safe?": "Alcohol",
    "I feel sad and have lost interest in everything": "Depression",
    "Why am I tired with low iron in my blood?": "Anaemia",
    "What are the symptoms of dengue fever?": "Dengue and severe dengue",
    "How does TB spread from person to person?": "Tuberculosis",
    "How do mosquitoes pass on malaria?": "Malaria",
    "How much fruit and vegetables should I have?": "Healthy diet",
    "Can type 2 diabetes be prevented?": "Diabetes",
}

top1 = top3 = 0
for question, topic in QUESTIONS.items():
    topics = [p["topic"] for p in rag.search(question)]
    top1 += topics[:1] == [topic]
    top3 += topic in topics
    if topic not in topics:
        print("missed:", question, "->", topics)

client = app.test_client()
def median_ms(path, body):
    times = []
    for _ in range(100):
        start = time.perf_counter()
        client.post(path, json=body)
        times.append(time.perf_counter() - start)
    return round(sorted(times)[50] * 1000, 2)


result = {"passages": len(rag.PASSAGES), "questions": len(QUESTIONS),
          "retrieval_top1": round(top1 / len(QUESTIONS), 3), "retrieval_top3": round(top3 / len(QUESTIONS), 3),
          "assess_median_ms": median_ms("/api/assess", person),
          "ask_median_ms_without_llm": median_ms("/api/ask", {"question": "How much salt per day?"})}
(Path(__file__).parent / "model" / "evaluation.json").write_text(json.dumps(result, indent=2))
print(json.dumps(result, indent=2))
