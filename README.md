# HealthFit AI

A free, open-source health web app. No login.

- **Health checkup:** blood pressure, sugar, oxygen, pulse and temperature, with cautions, history and a printout.
- **BMI:** body mass index and waist-to-height ratio.
- **Diabetes risk:** an estimate from a PyTorch model.
- **Ask:** text or voice questions answered with WHO fact sheets.
- **Photo scan:** an AI description of a visible concern (needs a Gemini key).
- **First aid and hospitals:** emergency numbers, steps, and map searches for care nearby.
- **Family profiles and tracker:** records, vaccinations and reminders for each person, saved only in the browser.
- **Languages:** menus, headings and main buttons in English, Hindi and Kannada. Written AI answers in Hindi and Kannada need a Gemini key; detailed health advice is in English.

It gives general information. It is not a medical device or a diagnosis.

## Run it

```sh
npm install
npm run build
cd ml
pip install -r requirements.txt
python app.py
```

Open http://localhost:5000. For development, run `python app.py` in `ml/` and `npm run dev` in a second terminal.

| Feature | Without a Gemini key | With a key |
|---|---|---|
| Risk check, tracker | Works | Works |
| Ask | Shows WHO passages | Writes an answer that cites them |
| Photo scan | Off | Works |

To switch Gemini on, copy `ml/.env.example` to `ml/.env` and add your key. Never commit it.

## Deploy

On Render, create a Blueprint from this repository (`render.yaml` builds the `Dockerfile`) and set `GEMINI_API_KEY`.

## Stack

React, TypeScript, Vite, Tailwind CSS, Flask, PyTorch, scikit-learn, FastEmbed (BAAI/bge-small-en-v1.5) and the Gemini API. The `supabase/` folder and dashboard pages are kept for adding accounts later.

## Measurements

Taken on a Windows laptop. Speeds are medians and exclude network and Gemini time.

**Search over 192 WHO passages**, on 42 questions written before any search was run on them, plus 5 off-topic questions:

| Method | Right sheet first | In top 3 | MRR | Median time | Off-topic rejected |
|---|---|---|---|---|---|
| Keywords (TF-IDF) | 59.5% | 66.7% | 0.665 | 0.7 ms | 0 of 5 |
| **Embeddings (used)** | **83.3%** | **92.9%** | **0.891** | 9.4 ms | 5 of 5 |
| Embeddings plus keywords | 85.7% | 95.2% | 0.912 | 10.7 ms | 5 of 5 |

Embeddings were chosen on a separate set of 15 tuning questions, where adding keywords did not help. The combined method scored slightly higher on the test set, but its cut-off returned nothing for 12 of the 42 questions, against 4 for embeddings.

**Risk model**, on 38,052 held-out records: ROC-AUC 0.828 (logistic regression 0.820), recall 0.59, precision 0.38.

**Server:** peak memory 359 MB with embeddings (162 MB with keywords only). Risk estimate 0.5 ms, question without Gemini 10 ms.

To reproduce: `pip install -r requirements-train.txt`, then `python evaluate.py` in `ml/`. To retrain the risk model, save the [CDC Diabetes Health Indicators](https://archive.ics.uci.edu/dataset/891/cdc+diabetes+health+indicators) CSV as `ml/data/diabetes.csv` and run `python train.py`. Refresh the sources with `python scripts/fetch_sources.py`. Set `SEARCH=keywords` to run without the embedding model.

## Tests

```sh
cd ml && python -m pytest -q
node --test tests-web/*.test.mjs
```

## Limits

- The risk model learned from a 2015 US survey and has not been validated for India.
- AI answers and photo descriptions can be wrong.
- The tracker is per browser. Use "Add to calendar" for reminders when the site is closed.

## License

MIT. The WHO text in `ml/knowledge` is under CC BY-NC-SA 3.0 IGO (non-commercial use only).
