import type { ReactNode } from 'react'
import type { Meter, TimeScale } from '../lib/api'
import type { HistoryState } from '../hooks/useDashboardData'
import { MeterCard } from './MeterCard'

export function MeterGridLayout({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">{children}</div>
}

interface Props {
  meters: Meter[]
  timeScale: TimeScale
  histories: Record<string, HistoryState>
}

export function MeterGrid({ meters, timeScale, histories }: Props) {
  if (meters.length === 0) return null
  return (
    <MeterGridLayout>
      {meters.map((m) => (
        <MeterCard key={m.device_id} meter={m} timeScale={timeScale} history={histories[m.device_id]} />
      ))}
    </MeterGridLayout>
  )
}
