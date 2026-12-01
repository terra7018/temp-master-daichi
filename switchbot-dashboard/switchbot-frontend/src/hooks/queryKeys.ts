import type { TimeScale } from '../api/types'

/** ポーリング間隔（旧実装の REFRESH_INTERVAL と同じ 30 秒） */
export const REFRESH_INTERVAL_MS = 30_000

export const queryKeys = {
  all: ['switchbot'] as const,
  meters: () => [...queryKeys.all, 'meters'] as const,
  status: () => [...queryKeys.all, 'status'] as const,
  history: (deviceId: string, timeScale: TimeScale) =>
    [...queryKeys.all, 'history', deviceId, timeScale] as const,
}
