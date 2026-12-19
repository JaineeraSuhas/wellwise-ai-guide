"""Small Gemini client. Every feature that uses it is off until GEMINI_API_KEY is set."""
import json
import os
import urllib.error
import urllib.request

SAFETY = ("You give general health information, not a diagnosis, and never give medicine doses. "
          "Only if the person describes signs of an emergency happening now, begin by telling them to call "
          "local emergency services (112 in India). Otherwise do not mention emergencies at all, not even as an \"if\" warning at the start. "
          "Suggest seeing a qualified professional when appropriate. Keep it short, in plain text.")


class GeminiError(Exception):
    pass


def enabled():
    return bool(os.getenv("GEMINI_API_KEY"))


def generate(parts, history=()):
    """parts: the new user message. history: earlier (role, text) turns."""
    model = os.getenv("GEMINI_MODEL", "gemini-flash-lite-latest")
    contents = [{"role": "model" if role == "assistant" else "user", "parts": [{"text": text}]}
                for role, text in history]
    contents.append({"role": "user", "parts": parts})
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        data=json.dumps({"systemInstruction": {"parts": [{"text": SAFETY}]}, "contents": contents}).encode(),
        headers={"Content-Type": "application/json", "x-goog-api-key": os.environ["GEMINI_API_KEY"]})
    try:
        with urllib.request.urlopen(req, timeout=30) as res:
            return json.load(res)["candidates"][0]["content"]["parts"][0]["text"]
    except urllib.error.HTTPError as err:
        print("Gemini error", err.code, err.read()[:500])
        raise GeminiError("The AI service is busy. Try again shortly." if err.code == 429 else "The AI service failed.")
    except (OSError, KeyError, IndexError, ValueError) as err:
        print("Gemini call failed", err)
        raise GeminiError("The AI service failed.")
