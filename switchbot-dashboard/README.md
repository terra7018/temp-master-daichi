# Temp Master Dashboard

A fullstack web dashboard to monitor temperature readings from SwitchBot Meter devices.

## Features

- React + Vite + TypeScript + Tailwind CSS frontend with multi-theme support (Light / Dark / Sepia / High Contrast, persisted in `localStorage` with `prefers-color-scheme` default)
- Temperature charts for all SwitchBot Meter devices using Recharts (theme-aware colors)
- Time scale switching (hour/day/week/month/year)
- Auto-refresh every 30 seconds (frontend) with background data collection (backend)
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

### Frontend (React + Vite + TypeScript + Tailwind CSS)

1. Navigate to the frontend directory:
   ```bash
   cd switchbot-frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. (Optional) Copy `.env.example` to `.env` if you want to override `VITE_API_URL`:
   ```bash
   cp .env.example .env
   ```
   > Note: `VITE_API_URL` overrides the endpoint for meters/status/history/refresh APIs, whereas `Download Backup` always calls `/api/backup` on the same origin serving the dashboard.

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open http://localhost:5173 in your browser.

6. Build for production (`dist/`):
   ```bash
   npm run build
   ```

7. (Optional) Serve the production build via FastAPI locally (bound to loopback `127.0.0.1`):
   ```bash
   ln -s ../switchbot-frontend/dist ../switchbot-backend/static
   cd ../switchbot-backend
   poetry run fastapi run app/main.py --host 127.0.0.1 --port 8000
   ```
   (Remove `switchbot-backend/static` before running `poetry run pytest`.)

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
