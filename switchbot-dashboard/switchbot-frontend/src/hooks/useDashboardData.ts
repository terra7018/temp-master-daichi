import { useQueries } from '@tanstack/react-query'
import { fetchMeters, fetchStatus } from '../api/client'
import type { Meter, StatusResponse } from '../api/types'
import { REFRESH_INTERVAL_MS, queryKeys } from './queryKeys'

export interface DashboardData {
  meters: Meter[]
  status: StatusResponse | undefined
  isLoading: boolean
  /** meters / status どちらかの取得エラー（表示用に接頭辞付き） */
  error: { label: string; cause: unknown } | null
  /** 両方の取得が最後に成功した時刻（ms） */
  lastRefreshAt: number
  /** /api/meters の取得が最後に成功した時刻（ms）。stale 判定の基準時刻 */
  metersUpdatedAt: number
}

/** /api/meters と /api/status を並列取得し、30 秒ごとにポーリングする */
export function useDashboardData(): DashboardData {
  const [metersQuery, statusQuery] = useQueries({
    queries: [
      {
        queryKey: queryKeys.meters(),
        queryFn: ({ signal }) => fetchMeters(signal),
        refetchInterval: REFRESH_INTERVAL_MS,
      },
      {
        queryKey: queryKeys.status(),
        queryFn: ({ signal }) => fetchStatus(signal),
        refetchInterval: REFRESH_INTERVAL_MS,
      },
    ],
  })

  let error: DashboardData['error'] = null
  if (metersQuery.isError) error = { label: 'Failed to fetch meters', cause: metersQuery.error }
  else if (statusQuery.isError) error = { label: 'Failed to fetch status', cause: statusQuery.error }

  return {
    meters: metersQuery.data?.meters ?? [],
    status: statusQuery.data,
    isLoading: metersQuery.isPending || statusQuery.isPending,
    error,
    lastRefreshAt: Math.min(metersQuery.dataUpdatedAt, statusQuery.dataUpdatedAt),
    metersUpdatedAt: metersQuery.dataUpdatedAt,
  }
}
