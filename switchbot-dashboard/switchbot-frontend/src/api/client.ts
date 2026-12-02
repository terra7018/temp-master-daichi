import { API_URL } from '../constants/meters';
import type {
  HistoryResponse,
  MetersResponse,
  StatusResponse,
  TimeScale,
} from '../types/meter';

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as T;
}

export function fetchMeters(signal?: AbortSignal): Promise<MetersResponse> {
  return fetchJson<MetersResponse>(`${API_URL}/api/meters`, { signal });
}

export function fetchStatus(signal?: AbortSignal): Promise<StatusResponse> {
  return fetchJson<StatusResponse>(`${API_URL}/api/status`, { signal });
}

export function fetchHistory(
  deviceId: string,
  timeScale: TimeScale,
  signal?: AbortSignal
): Promise<HistoryResponse> {
  const params = new URLSearchParams({ time_scale: timeScale });
  return fetchJson<HistoryResponse>(
    `${API_URL}/api/meters/${encodeURIComponent(deviceId)}/history?${params.toString()}`,
    { signal }
  );
}

export async function triggerRefresh(): Promise<void> {
  const res = await fetch(`${API_URL}/api/meters/refresh`, {
    method: 'POST',
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`);
  }
}

export async function downloadBackup(): Promise<void> {
  const res = await fetch('/api/backup');
  if (!res.ok) {
    let requestId: string | undefined;
    try {
      const data = (await res.json()) as { request_id?: string };
      requestId = data?.request_id;
    } catch {
      // Response body may not be JSON
    }
    throw new Error(
      `Failed to download backup (HTTP ${res.status}).${requestId ? ` Request ID: ${requestId}` : ''}`
    );
  }

  const disposition = res.headers.get('Content-Disposition') ?? '';
  const match = disposition.match(/filename="?([^";]+)"?/);
  const filename = match ? match[1] : 'switchbot_backup.db';

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
