import type { Meter, TimeScale } from '../lib/api'
import { MeterCard } from './MeterCard'

export function StaleMetersSection({ meters, timeScale }: { meters: Meter[]; timeScale: TimeScale }) {
  if (meters.length === 0) return null
  return (
    <section data-testid="stale-meters" className="space-y-3">
      <div>
        <h3 className="text-lg font-semibold text-warning-soft-foreground">⚠ 未更新のメーター</h3>
        <p className="text-xs text-warning-soft-foreground">1週間以上更新されていないデバイス</p>
      </div>
      <div className="grid gap-4 rounded-lg border border-warning bg-warning-soft p-4 sm:grid-cols-2 lg:grid-cols-3">
        {meters.map((meter) => (
          <MeterCard key={meter.device_id} meter={meter} stale timeScale={timeScale} />
        ))}
      </div>
    </section>
  )
}
