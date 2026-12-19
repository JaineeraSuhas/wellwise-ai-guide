"""Download WHO fact sheets and cut them into passages for retrieval.

WHO web content is published under CC BY-NC-SA 3.0 IGO: keep the attribution, non-commercial use only.
"""
import json
import re
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path

BASE = "https://www.who.int/news-room/fact-sheets/detail/"
PAGES = ["diabetes", "hypertension", "healthy-diet", "physical-activity", "obesity-and-overweight",
         "cardiovascular-diseases-(cvds)", "tobacco", "alcohol", "mental-disorders", "depression",
         "anaemia", "dengue-and-severe-dengue", "tuberculosis", "malaria"]
OUT = Path(__file__).resolve().parents[1] / "knowledge" / "passages.json"


class Article(HTMLParser):
    """Collect the text of headings, paragraphs and list items inside <article>."""

    def __init__(self):
        super().__init__()
        self.depth, self.tag, self.text, self.blocks = 0, None, [], []

    def handle_starttag(self, tag, attrs):
        if tag == "article":
            self.depth += 1
        elif self.depth and tag in ("h1", "h2", "h3", "p", "li"):
            self.flush()
            self.tag = tag

    def handle_endtag(self, tag):
        if tag == "article":
            self.depth -= 1
        elif tag == self.tag:
            self.flush()

    def handle_data(self, data):
        if self.depth and self.tag:
            self.text.append(data)

    def flush(self):
        text = re.sub(r"\s+", " ", "".join(self.text)).strip()
        if self.tag and text:
            self.blocks.append((self.tag, text))
        self.tag, self.text = None, []


def passages(slug):
    url = BASE + slug
    req = urllib.request.Request(url, headers={"User-Agent": "healthfit-ai/1.0"})
    with urllib.request.urlopen(req, timeout=30) as res:
        parser = Article()
        parser.feed(res.read().decode("utf-8", "replace"))
    topic = slug.replace("-(cvds)", "").replace("-", " ").capitalize()
    out, section, chunk = [], "Overview", []

    def close():
        text = " ".join(chunk)
        if len(text) > 120 and section.lower() not in ("references", "who response"):
            out.append({"topic": topic, "section": section, "text": text, "url": url})
        chunk.clear()

    for tag, text in parser.blocks:
        if tag in ("h1", "h2", "h3"):
            close()
            section = text
        else:
            chunk.append(text)
            if sum(map(len, chunk)) > 700:
                close()
    close()
    return out


def safe(slug):
    try:
        return passages(slug)
    except OSError as err:
        print("skipped", slug, err)
        return []


if __name__ == "__main__":
    with ThreadPoolExecutor(6) as pool:
        results = list(pool.map(safe, PAGES))
    for slug, found in zip(PAGES, results):
        print(f"{slug:35s} {len(found)} passages")
    OUT.write_text(json.dumps([p for r in results for p in r], ensure_ascii=False, indent=1), encoding="utf-8")
