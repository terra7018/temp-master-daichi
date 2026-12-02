import { useQueries, useQuery } from '@tanstack/react-query'
import { api, type Meter, type TimeScale } from '../lib/api'

export const REFRESH_INTERVAL_MS = 30_000

export const queryKeys = {
  meters: ['meters'] as const,
  status: ['status'] as const,
  history: (deviceId: string, timeScale: TimeScale) => ['history', deviceId, timeScale] as const,
  allHistory: ['history'] as const,
}

export function useMeters() {
  return useQuery({
    queryKey: queryKeys.meters,
    queryFn: ({ signal }) => api.getMeters(signal),
    refetchInterval: REFRESH_INTERVAL_MS,
    meta: { errorMessage: 'Failed to fetch meters' },
  })
}

export function useStatus() {
  return useQuery({
    queryKey: queryKeys.status,
    queryFn: ({ signal }) => api.getStatus(signal),
    refetchInterval: REFRESH_INTERVAL_MS,
    meta: { errorMessage: 'Failed to fetch status' },
  })
}

export function useMeterHistories(meters: Meter[], timeScale: TimeScale) {
  return useQueries({
    queries: meters.map((meter) => ({
      queryKey: queryKeys.history(meter.device_id, timeScale),
      queryFn: ({ signal }: { signal: AbortSignal }) => api.getMeterHistory(meter.device_id, timeScale, signal),
      refetchInterval: REFRESH_INTERVAL_MS,
      meta: { errorMessage: `Failed to fetch history for ${meter.device_name}` },
    })),
  })
}
