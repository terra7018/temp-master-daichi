# ---- ステージ1: フロントエンド（Vite + React）のビルド ----
FROM node:22-slim AS frontend
WORKDIR /frontend

# 依存関係のみ先にコピーしてレイヤーキャッシュを効かせる
COPY switchbot-frontend/package.json switchbot-frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY switchbot-frontend/ ./
# API のベースURL。未指定なら同一オリジン（このコンテナの FastAPI）を参照する
ARG VITE_API_URL=""
ENV VITE_API_URL=${VITE_API_URL}
RUN npm run build

# ---- ステージ2: バックエンド（FastAPI）がビルド済みフロントエンドを配信する ----
FROM python:3.12-slim
WORKDIR /app

# Install poetry
RUN pip install poetry

# Copy and install backend dependencies
COPY switchbot-backend/pyproject.toml switchbot-backend/poetry.lock ./
RUN poetry config virtualenvs.create true && \
    poetry config virtualenvs.in-project true && \
    poetry install --only main --no-root --no-interaction --no-ansi

# Copy backend application code
COPY switchbot-backend/app/ ./app/

# vite build の成果物（dist/）を static/ として配置し、/ で配信する
COPY --from=frontend /frontend/dist/ ./static/

EXPOSE 8000

CMD [".venv/bin/fastapi", "run", "app/main.py", "--host", "0.0.0.0", "--port", "8000"]
