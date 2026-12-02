import type { Meter, TimeScale } from '../lib/api'
import { MeterCard } from './MeterCard'
import { MeterGridLayout } from './MeterGrid'

export function StaleMetersSection({ meters, timeScale }: { meters: Meter[]; timeScale: TimeScale }) {
  if (meters.length === 0) return null
  return (
    <section data-testid="stale-meters" aria-labelledby="stale-meters-title" className="space-y-3">
      <div>
        <h2 id="stale-meters-title" className="text-lg font-semibold text-warning">
          ⚠ 未更新のメーター
        </h2>
        <p className="text-xs text-warning">1週間以上更新されていないデバイス</p>
      </div>
      <div className="rounded-xl border border-warning-border bg-warning-surface p-4">
        <MeterGridLayout>
          {meters.map((m) => (
            <MeterCard key={m.device_id} meter={m} timeScale={timeScale} stale />
          ))}
        </MeterGridLayout>
      </div>
    </section>
  )
}
