# HealthFit AI

A health assistant web app: chat by text or voice, photo descriptions, health records, vaccination dates and reminders.

It gives general information and is not a medical device or a diagnosis.

## Stack

React, TypeScript, Vite, Tailwind CSS, Supabase (auth, PostgreSQL with row-level security, storage, edge functions) the Gemini API, and a Python service (PyTorch, scikit-learn, Flask).

## Run the Health Check (no accounts needed)

```sh
cd ml
pip install -r requirements.txt
python app.py
```

In a second terminal run `npm install` and `npm run dev`, then open http://localhost:8080/check.

Set `GEMINI_API_KEY` before `python app.py` to get a written answer above the WHO passages.

## Model and retrieval results

| Measure | Value |
|---|---|
| Neural network ROC-AUC (38,052 held-out rows) | 0.828 |
| Logistic regression ROC-AUC, same rows | 0.820 |
| Recall / precision at the chosen threshold | 0.59 / 0.38 |
| WHO passages indexed | 192 |
| Right fact sheet first / in the top 3 (15 hand-written questions) | 0.67 / 1.00 |

To retrain: `pip install -r requirements-train.txt`, save the [CDC Diabetes Health Indicators](https://archive.ics.uci.edu/dataset/891/cdc+diabetes+health+indicators) CSV as `ml/data/diabetes.csv`, then `python train.py && python evaluate.py`. Refresh the sources with `python scripts/fetch_sources.py`.

WHO text in `ml/knowledge` is used under CC BY-NC-SA 3.0 IGO (non-commercial).

## Accounts, chat and records (Supabase)

1. Create a Supabase project.
2. Copy `.env.example` to `.env` and fill it in.
3. Set up the backend:

```sh
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push
npx supabase secrets set GEMINI_API_KEY=<your-key>
npx supabase secrets set RAG_API_URL=<url-of-the-deployed-python-service>
npx supabase functions deploy health-chat
npx supabase functions deploy image-analysis
```

## Limits

- Reminders show only while the Reminders tab is open.
- The risk model learned from a 2015 US survey and has not been validated for India.
- Photo descriptions come from a general AI model and can be wrong.
