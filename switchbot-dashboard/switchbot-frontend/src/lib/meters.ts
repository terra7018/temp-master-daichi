import type { Meter } from './api'

export const STALE_METER_THRESHOLD_MS = 7 * 24 * 60 * 60 * 1000

export function isStaleMeter(meter: Meter, now: number = Date.now()): boolean {
  if (!meter.last_updated) return true
  const lastUpdated = new Date(meter.last_updated).getTime()
  if (Number.isNaN(lastUpdated)) return true
  return now - lastUpdated >= STALE_METER_THRESHOLD_MS
}
