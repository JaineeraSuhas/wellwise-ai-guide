FROM node:22-slim AS web
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM python:3.12-slim
WORKDIR /app
COPY ml/requirements.txt ml/
RUN pip install --no-cache-dir -r ml/requirements.txt
COPY ml ml
# download the embedding model and index the passages while building, not at first request
RUN cd ml && python -c "import retrieval; assert retrieval.EMBEDDINGS"
COPY --from=web /app/dist dist
WORKDIR /app/ml
CMD gunicorn --workers 1 --threads 8 --timeout 60 --bind 0.0.0.0:${PORT:-8000} app:app
