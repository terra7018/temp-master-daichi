export type TimeScale = 'hour' | 'day' | 'week' | 'month' | 'year'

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

export interface MetersResponse {
  meters: Meter[]
  last_updated: string | null
}

export interface StatusResponse {
  configured: boolean
  meters_count: number
  is_rate_limited: boolean
  backoff_remaining: number
  last_api_call: number
  collection_interval: number
}

export interface Reading {
  timestamp: string
  temperature: number
  humidity: number
  battery: number | null
}

export interface HistoryResponse {
  device_id: string
  time_scale: TimeScale
  history: Reading[]
}

export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`
}

export class ApiError extends Error {
  readonly status: number
  readonly requestId?: string

  constructor(message: string, status: number, requestId?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.requestId = requestId
  }
}

async function toApiError(res: Response, label: string): Promise<ApiError> {
  let requestId: string | undefined
  try {
    const body = (await res.json()) as { request_id?: string }
    requestId = body?.request_id
  } catch {
    requestId = res.headers.get('X-Request-ID') ?? undefined
  }
  const suffix = requestId ? ` Request ID: ${requestId}` : ''
  return new ApiError(`${label} (HTTP ${res.status}).${suffix}`, res.status, requestId)
}

async function request<T>(path: string, label: string, init?: RequestInit): Promise<T> {
  const res = await fetch(apiUrl(path), init)
  if (!res.ok) throw await toApiError(res, label)
  return (await res.json()) as T
}

export function fetchMeters(signal?: AbortSignal): Promise<MetersResponse> {
  return request('/api/meters', 'Failed to fetch meters', { signal })
}

export function fetchStatus(signal?: AbortSignal): Promise<StatusResponse> {
  return request('/api/status', 'Failed to fetch status', { signal })
}

export function fetchHistory(
  deviceId: string,
  timeScale: TimeScale,
  signal?: AbortSignal,
): Promise<HistoryResponse> {
  const params = new URLSearchParams({ time_scale: timeScale })
  return request(
    `/api/meters/${encodeURIComponent(deviceId)}/history?${params}`,
    'Failed to fetch history',
    { signal },
  )
}

export function triggerRefresh(): Promise<{ status: string; meters_count: number }> {
  return request('/api/meters/refresh', 'Failed to refresh', { method: 'POST' })
}

export async function downloadBackup(): Promise<void> {
  const res = await fetch(apiUrl('/api/backup'))
  if (!res.ok) throw await toApiError(res, 'Failed to download backup')

  const disposition = res.headers.get('Content-Disposition') ?? ''
  const match = disposition.match(/filename="?([^";]+)"?/)
  const filename = match?.[1] ?? 'switchbot_backup.db'

  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
