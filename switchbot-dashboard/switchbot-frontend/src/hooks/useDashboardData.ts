import { useQueries, useQuery } from '@tanstack/react-query'
import { fetchHistory, fetchMeters, fetchStatus, type Meter, type Reading, type TimeScale } from '../lib/api'
import { REFRESH_INTERVAL_MS } from '../lib/meters'

export const queryKeys = {
  meters: ['meters'] as const,
  status: ['status'] as const,
  history: (deviceId: string, timeScale: TimeScale) => ['history', deviceId, timeScale] as const,
}

export function useMeters() {
  return useQuery({
    queryKey: queryKeys.meters,
    queryFn: ({ signal }) => fetchMeters(signal),
    refetchInterval: REFRESH_INTERVAL_MS,
  })
}

export function useStatus() {
  return useQuery({
    queryKey: queryKeys.status,
    queryFn: ({ signal }) => fetchStatus(signal),
    refetchInterval: REFRESH_INTERVAL_MS,
  })
}

export interface HistoryState {
  data: Reading[] | undefined
  isPending: boolean
  isError: boolean
}

export function useMeterHistories(meters: Meter[], timeScale: TimeScale): Record<string, HistoryState> {
  return useQueries({
    queries: meters.map((m) => ({
      queryKey: queryKeys.history(m.device_id, timeScale),
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchHistory(m.device_id, timeScale, signal),
      refetchInterval: REFRESH_INTERVAL_MS,
    })),
    combine: (results) => {
      const byId: Record<string, HistoryState> = {}
      results.forEach((r, i) => {
        byId[meters[i].device_id] = {
          data: r.data?.history,
          isPending: r.isPending,
          isError: r.isError,
        }
      })
      return byId
    },
  })
}
