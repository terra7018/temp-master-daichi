import { useQuery } from '@tanstack/react-query'
import { fetchHistory } from '../api/client'
import type { TimeScale } from '../api/types'
import { REFRESH_INTERVAL_MS, queryKeys } from './queryKeys'

/** メーター1台分の履歴。一覧と同じ間隔で再取得する */
export function useMeterHistory(deviceId: string, timeScale: TimeScale, enabled = true) {
  return useQuery({
    queryKey: queryKeys.history(deviceId, timeScale),
    queryFn: ({ signal }) => fetchHistory(deviceId, timeScale, signal),
    select: (data) => data.history,
    refetchInterval: REFRESH_INTERVAL_MS,
    enabled,
  })
}
