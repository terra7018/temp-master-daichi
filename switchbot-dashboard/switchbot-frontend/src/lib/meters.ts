import type { Meter, TimeScale } from './api'

export const REFRESH_INTERVAL_MS = 30_000
export const STALE_METER_THRESHOLD_MS = 7 * 24 * 60 * 60 * 1000

export const TIME_SCALE_OPTIONS: ReadonlyArray<{ value: TimeScale; label: string }> = [
  { value: 'hour', label: 'Last Hour' },
  { value: 'day', label: 'Last 24 Hours' },
  { value: 'week', label: 'Last 7 Days' },
  { value: 'month', label: 'Last 30 Days' },
  { value: 'year', label: 'Last Year' },
]

export function isStaleMeter(meter: Meter, now = Date.now()): boolean {
  if (!meter.last_updated) return true
  const t = new Date(meter.last_updated).getTime()
  if (Number.isNaN(t)) return true
  return now - t >= STALE_METER_THRESHOLD_MS
}

export function partitionMeters(meters: Meter[]): { active: Meter[]; stale: Meter[] } {
  const now = Date.now()
  const active: Meter[] = []
  const stale: Meter[] = []
  for (const m of meters) (isStaleMeter(m, now) ? stale : active).push(m)
  return { active, stale }
}

const pad2 = (n: number) => String(n).padStart(2, '0')
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function formatTimestamp(timestamp: string | number, timeScale: TimeScale): string {
  const d = new Date(timestamp)
  const hm = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
  switch (timeScale) {
    case 'hour':
    case 'day':
      return hm
    case 'week':
      return `${DAYS[d.getDay()]} ${pad2(d.getHours())}`
    case 'month':
    case 'year':
      return `${MONTHS[d.getMonth()]} ${d.getDate()}`
  }
}

export function formatClock(ms: number): string {
  const d = new Date(ms)
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`
}
