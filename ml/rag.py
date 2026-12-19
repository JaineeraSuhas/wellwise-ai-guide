"""Retrieval over WHO fact-sheet passages (TF-IDF), plus an optional Gemini answer."""
import gemini
from retrieval import PASSAGES, search

URGENT = ("chest pain", "can't breathe", "cannot breathe", "trouble breathing", "suicide", "kill myself",
          "unconscious", "having a stroke", "heavy bleeding", "seizure")
URGENT_TEXT = {
    "en": "This may be an emergency. Call your local emergency number (112 in India) now.",
    "hi": "यह आपात स्थिति हो सकती है। तुरंत 112 पर कॉल करें।",
    "kn": "ಇದು ತುರ್ತು ಪರಿಸ್ಥಿತಿ ಆಗಿರಬಹುದು. ತಕ್ಷಣ 112 ಗೆ ಕರೆ ಮಾಡಿ.",
}
LANGUAGES = {"en": "English", "hi": "Hindi", "kn": "Kannada"}


def generate(question, found, history=(), language="en"):
    """Gemini answer grounded in the passages, or None without a key or if the call fails."""
    if not gemini.enabled():
        return None
    sources = "\n\n".join(f"[{i}] {p['topic']} - {p['section']}: {p['text']}" for i, p in enumerate(found, 1))
    prompt = ("Answer the question directly and practically. Where the numbered WHO sources cover it, use them and "
              "cite them like [1]. Where they do not, give well-established general advice without citations and "
              "without discussing the sources. "
              f"Write the answer in {LANGUAGES[language]}.\n\n"
              f"Sources:\n{sources or 'none found'}\n\nQuestion: {question}")
    try:
        return gemini.generate([{"text": prompt}], history)
    except gemini.GeminiError:  # the passages are still returned
        return None


def to_english(question):
    """The fact sheets are in English, so other languages are translated before searching."""
    try:
        return gemini.generate([{"text": f"Translate to English. Reply with the translation only:\n{question}"}])
    except gemini.GeminiError:
        return question


def ask(question, history=(), language="en"):
    english = to_english(question) if language != "en" and gemini.enabled() else question
    # a short follow-up such as "how to prevent it?" is searched together with the question before it
    previous = [text for role, text in history if role == "user"]
    query = english
    if previous and len(english.split()) < 6:
        earlier = to_english(previous[-1]) if language != "en" and gemini.enabled() else previous[-1]
        query = f"{earlier} {english}"
    found = search(query)
    urgent = any(w in english.lower() for w in URGENT)
    return {"urgent": URGENT_TEXT[language] if urgent else None,
            "answer": generate(question, found, history, language), "sources": found}
