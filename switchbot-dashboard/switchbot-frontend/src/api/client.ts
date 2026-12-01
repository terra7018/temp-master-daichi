import type {
  HistoryResponse,
  MetersResponse,
  RefreshResponse,
  StatusResponse,
  TimeScale,
} from './types'

/** API のベースURL。VITE_API_URL 未設定時は空文字（同一オリジン）になる */
export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

const DEFAULT_BACKUP_FILENAME = 'switchbot_backup.db'

/** HTTP エラー。バックエンドが返す request_id があれば保持する */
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

function buildUrl(path: string): string {
  return `${API_BASE_URL}${path}`
}

async function toApiError(res: Response): Promise<ApiError> {
  let detail: string | undefined
  let requestId: string | undefined
  try {
    const body: unknown = await res.json()
    if (body && typeof body === 'object') {
      const record = body as Record<string, unknown>
      if (typeof record.detail === 'string') detail = record.detail
      if (typeof record.request_id === 'string') requestId = record.request_id
    }
  } catch {
    // JSON 以外のエラーボディは無視してステータスのみで報告する
  }
  requestId ??= res.headers.get('X-Request-ID') ?? undefined
  const message = `HTTP ${res.status}${detail ? `: ${detail}` : ''}`
  return new ApiError(message, res.status, requestId)
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(buildUrl(path), {
    ...init,
    headers: { Accept: 'application/json', ...init?.headers },
  })
  if (!res.ok) throw await toApiError(res)
  return (await res.json()) as T
}

export function fetchMeters(signal?: AbortSignal): Promise<MetersResponse> {
  return requestJson<MetersResponse>('/api/meters', { signal })
}

export function fetchStatus(signal?: AbortSignal): Promise<StatusResponse> {
  return requestJson<StatusResponse>('/api/status', { signal })
}

export function fetchHistory(
  deviceId: string,
  timeScale: TimeScale,
  signal?: AbortSignal,
): Promise<HistoryResponse> {
  const query = new URLSearchParams({ time_scale: timeScale })
  return requestJson<HistoryResponse>(
    `/api/meters/${encodeURIComponent(deviceId)}/history?${query.toString()}`,
    { signal },
  )
}

export function triggerRefresh(): Promise<RefreshResponse> {
  return requestJson<RefreshResponse>('/api/meters/refresh', { method: 'POST' })
}

/** Content-Disposition ヘッダからファイル名を取り出す（旧実装と同じ正規表現） */
export function parseFilename(disposition: string | null): string {
  const match = (disposition ?? '').match(/filename="?([^";]+)"?/)
  return match ? match[1] : DEFAULT_BACKUP_FILENAME
}

/** /api/backup を取得し、ブラウザにファイルとして保存させる */
export async function downloadBackup(): Promise<string> {
  const res = await fetch(buildUrl('/api/backup'))
  if (!res.ok) throw await toApiError(res)

  const filename = parseFilename(res.headers.get('Content-Disposition'))
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  try {
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
  } finally {
    URL.revokeObjectURL(url)
  }
  return filename
}

/** 画面表示用にエラーを文字列化する */
export function describeError(error: unknown): string {
  if (error instanceof ApiError) {
    return error.requestId ? `${error.message} (Request ID: ${error.requestId})` : error.message
  }
  if (error instanceof Error) return error.message
  return String(error)
}
