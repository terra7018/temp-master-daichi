# Temp Master Dashboard

A fullstack web dashboard to monitor temperature readings from SwitchBot Meter devices.

## Features

- Temperature charts for all SwitchBot Meter devices using Recharts
- Time scale switching (hour/day/week/month/year)
- Light / dark / system themes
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

React + TypeScript + Vite app (TanStack Query, Recharts, Tailwind CSS). Requires Node.js 24 (see `.nvmrc`).

1. Navigate to the frontend directory:
   ```bash
   cd switchbot-frontend
   ```

2. Install dependencies:
   ```bash
   npm ci
   ```

3. (Optional) Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   - `VITE_API_URL`: base URL of the backend API. Leave empty (default) to call the same origin (`/api/...`).
   - `VITE_PROXY_TARGET`: dev server only. `npm run dev` proxies `/api` to this URL (default `http://localhost:8000`).

4. Start the backend (see above), then the dev server:
   ```bash
   npm run dev
   ```

5. Open http://localhost:5173 in your browser

#### Build

```bash
npm run build      # type-check + production build into dist/
npm run typecheck  # type-check only
npm run preview    # serve dist/ locally
```

To serve the built frontend from the backend locally (same as Docker), symlink `dist/` as the backend's `static/` directory and restart the backend:

```bash
ln -s ../switchbot-frontend/dist switchbot-backend/static
```

#### Structure

- `src/lib/api.ts` - typed API client (`VITE_API_URL` base URL)
- `src/hooks/useDashboardData.ts` - TanStack Query hooks (30s polling)
- `src/config/displayNames.ts` - device name -> display name mapping
- `src/theme/ThemeProvider.tsx` - light / dark / system themes (`data-theme` + CSS variables in `src/index.css`, persisted in localStorage)
- `src/components/` - UI components

### Docker

The `Dockerfile` is multi-stage: a Node stage runs `npm ci && npm run build`, and the generated `dist/` is copied into the Python image as `static/`, which FastAPI serves at `/`.

```bash
docker build -t temp-master .
```

## API Endpoints

- `GET /api/meters` - Returns list of all meter devices with current temperature (from cache)
- `GET /api/meters/{device_id}/history` - Returns temperature history with time_scale parameter
- `POST /api/meters/refresh` - Triggers immediate data collection
- `GET /api/status` - Returns backend status and configuration
- `GET /api/backup` - Downloads a SQLite database snapshot

## Notes

- Temperature history is stored in memory and resets on backend restart
- Backend data collection interval: 2 minutes minimum
- Frontend refresh interval: 30 seconds
- SwitchBot API has strict rate limits (~10000 requests/day)
