# Temp Master Dashboard

A fullstack web dashboard to monitor temperature readings from SwitchBot Meter devices.

## Features

- Temperature charts for all SwitchBot Meter devices using Recharts
- Time scale switching (hour/day/month/year)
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

3. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open http://localhost:5173 in your browser

## API Endpoints

- `GET /api/meters` - Returns list of all meter devices with current temperature (from cache)
- `GET /api/meters/{device_id}/history` - Returns temperature history with time_scale parameter
- `POST /api/meters/refresh` - Triggers immediate data collection
- `GET /api/status` - Returns backend status and configuration
- `POST /api/import` - Imports devices/readings from another backend instance (admin only, see below)

## Admin API (`POST /api/import`)

`POST /api/import` requires the `ADMIN_API_TOKEN` environment variable.

- If `ADMIN_API_TOKEN` is unset or empty, the endpoint is disabled and returns `404` (fail-closed). A `5xx` is not used so that disabled-endpoint requests do not trigger Slack error alerts.
- Requests must send `Authorization: Bearer <ADMIN_API_TOKEN>`. Missing/non-Bearer header returns `401`, wrong token returns `403`.
- Payload limits: request body up to 10 MB (`413` otherwise), up to 100 devices and 10,000 readings per device. Temperature must be between -50 and 100, humidity and battery between 0 and 100. Violations return `422`; validation stops at the first invalid device/reading, so only its errors are reported.
- The request body is read only after the token check passes.

Generate a token into a private directory outside the repository and set it on Fly.io. `fly secrets import` reads the value from stdin, so the token does not appear in process arguments:

```bash
umask 077
TOKEN_DIR="$(mktemp -d)"
python3 -c 'import secrets; print("ADMIN_API_TOKEN=" + secrets.token_urlsafe(32))' > "$TOKEN_DIR/admin_token.env"
fly secrets import -a temp-master < "$TOKEN_DIR/admin_token.env"
```

Store the token in a password manager. Use the same file for requests: `printf` is a shell builtin and `curl -H @file` reads the header from a file, so the token is not passed as a command argument:

```bash
printf 'Authorization: Bearer %s\n' "$(cut -d= -f2- "$TOKEN_DIR/admin_token.env")" > "$TOKEN_DIR/auth_header.txt"
curl -X POST https://temp-master.fly.dev/api/import \
  -H @"$TOKEN_DIR/auth_header.txt" \
  -H "Content-Type: application/json" \
  --data-binary @export.json
rm -rf "$TOKEN_DIR"
```

To disable the endpoint again, run `fly secrets unset ADMIN_API_TOKEN -a temp-master`.

## Notes

- Temperature history is stored in memory and resets on backend restart
- Backend data collection interval: 2 minutes minimum
- Frontend refresh interval: 30 seconds
- SwitchBot API has strict rate limits (~10000 requests/day)
