# Temp Master Dashboard

A fullstack web dashboard to monitor temperature readings from SwitchBot Meter devices.

## Features

- Temperature charts for all SwitchBot Meter devices using Recharts
- Time scale switching (hour/day/week/month/year)
- Auto-refresh every 30 seconds (frontend) with background data collection every 2 minutes (backend)
- Rate limiting protection with exponential backoff
- All API calls are cached - GET endpoints never call SwitchBot API directly

## Setup

### Backend

1. Navigate to the backend directory:
   ```bash
   cd switchbot-backend
   ```

2. Install dependencies:
   ```bash
   poetry install
   ```

3. Copy `.env.example` to `.env` and add your SwitchBot credentials:
   ```bash
   cp .env.example .env
   ```
   
   Get your credentials from the SwitchBot app:
   - Go to Profile > Preferences > About
   - Tap App Version 10 times to enable Developer Options
   - Go to Developer Options > Get Token

4. Start the development server:
   ```bash
   poetry run fastapi dev app/main.py
   ```

### Frontend

1. Navigate to the frontend directory:
   ```bash
   cd switchbot-frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. (Optional) Copy `.env.example` to `.env`. `VITE_API_URL` is empty by default so all API calls use same-origin relative paths; `npm run dev` proxies `/api` to `VITE_DEV_PROXY_TARGET` (default `http://localhost:8000`).
   ```bash
   cp .env.example .env
   ```

4. Start the development server (backend must be running):
   ```bash
   npm run dev
   ```

5. Open http://localhost:5173 in your browser

Other scripts: `npm run build` (type-check + production build to `dist/`), `npm run lint`, `npm run typecheck`.

The frontend is React + TypeScript + Vite, styled with Tailwind CSS v4, charts with Recharts and data fetching with TanStack Query. Themes (`light` / `dark` / `industrial`) are CSS variables keyed on `data-theme` in `src/index.css`.

### Docker

`Dockerfile` is multi-stage: it builds the frontend with `node:22-alpine` and copies `dist/` into the backend image's `static/`, which FastAPI serves at `/` with SPA fallback.

## API Endpoints

- `GET /api/meters` - Returns list of all meter devices with current temperature (from cache)
- `GET /api/meters/{device_id}/history` - Returns temperature history with time_scale parameter
- `POST /api/meters/refresh` - Triggers immediate data collection
- `GET /api/status` - Returns backend status and configuration

## Notes

- Temperature history is stored in memory and resets on backend restart
- Backend data collection interval: 2 minutes minimum
- Frontend refresh interval: 30 seconds
- SwitchBot API has strict rate limits (~10000 requests/day)
