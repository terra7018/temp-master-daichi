// Typed client for the FastAPI backend (switchbot-backend/app/main.py).
// All requests use paths relative to VITE_API_URL; when unset they are same-origin.

export const TIME_SCALES = ['hour', 'day', 'week', 'month', 'year'] as const
export type TimeScale = (typeof TIME_SCALES)[number]

/** `MeterDevice.model_dump()` */
export interface Meter {
  device_id: string
  device_name: string
  device_type: string
  hub_device_id: string | null
  current_temperature: number | null
  current_humidity: number | null
  battery: number | null
  last_updated: string | null
}

/** `GET /api/meters` */
export interface MetersResponse {
  meters: Meter[]
  last_updated: string | null
}

/** `MeterReading.model_dump()` */
export interface MeterReading {
  timestamp: string
  temperature: number
  humidity: number
  battery: number | null
}

/** `GET /api/meters/{device_id}/history` */
export interface MeterHistoryResponse {
  device_id: string
  time_scale: TimeScale
  history: MeterReading[]
  device: Meter | null
}

/** `GET /api/status` */
export interface StatusResponse {
  configured: boolean
  meters_count: number
  is_rate_limited: boolean
  backoff_remaining: number
  last_api_call: number
  collection_interval: number
}

/** `POST /api/meters/refresh` */
export interface RefreshResponse {
  status: string
  message: string
  meters_count: number
}

export interface BackupFile {
  blob: Blob
  filename: string
}

export class ApiError extends Error {
  readonly status: number
  readonly requestId: string | null

  constructor(message: string, status: number, requestId: string | null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.requestId = requestId
  }
}

const BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

export function apiUrl(path: string): string {
  return `${BASE_URL}${path}`
}

async function toApiError(res: Response): Promise<ApiError> {
  let detail: string | null = null
  let requestId: string | null = res.headers.get('X-Request-ID')
  try {
    const body: unknown = await res.json()
    if (body && typeof body === 'object') {
      const record = body as Record<string, unknown>
      if (typeof record.detail === 'string') detail = record.detail
      if (typeof record.request_id === 'string') requestId = record.request_id
    }
  } catch {
    // Non-JSON error body; fall back to the status line.
  }
  const message = `HTTP ${res.status}${detail ? `: ${detail}` : res.statusText ? ` ${res.statusText}` : ''}`
  return new ApiError(message, res.status, requestId)
}

async function request(path: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(apiUrl(path), init)
  if (!res.ok) throw await toApiError(res)
  return res
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await request(path, { ...init, headers: { Accept: 'application/json', ...init?.headers } })
  return (await res.json()) as T
}

function parseFilename(disposition: string | null): string | null {
  if (!disposition) return null
  const encoded = disposition.match(/filename\*=(?:UTF-8'')?([^;]+)/i)
  if (encoded) {
    try {
      return decodeURIComponent(encoded[1].trim().replace(/^"|"$/g, ''))
    } catch {
      // Fall through to the plain filename parameter.
    }
  }
  const plain = disposition.match(/filename="?([^";]+)"?/i)
  return plain ? plain[1] : null
}

export const api = {
  getMeters(signal?: AbortSignal): Promise<MetersResponse> {
    return requestJson('/api/meters', { signal })
  },

  getStatus(signal?: AbortSignal): Promise<StatusResponse> {
    return requestJson('/api/status', { signal })
  },

  getMeterHistory(deviceId: string, timeScale: TimeScale, signal?: AbortSignal): Promise<MeterHistoryResponse> {
    const query = new URLSearchParams({ time_scale: timeScale })
    return requestJson(`/api/meters/${encodeURIComponent(deviceId)}/history?${query}`, { signal })
  },

  refreshMeters(): Promise<RefreshResponse> {
    return requestJson('/api/meters/refresh', { method: 'POST' })
  },

  async downloadBackup(): Promise<BackupFile> {
    const res = await request('/api/backup')
    const filename = parseFilename(res.headers.get('Content-Disposition')) ?? 'switchbot_backup.db'
    return { blob: await res.blob(), filename }
  },
}

export function describeError(error: unknown): string {
  if (error instanceof ApiError) {
    return error.requestId ? `${error.message} (Request ID: ${error.requestId})` : error.message
  }
  if (error instanceof Error) return error.message
  return String(error)
}
