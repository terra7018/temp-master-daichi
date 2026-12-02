import { AlertTriangle } from 'lucide-react';
import type { MeterDevice, TimeScale } from '../types/meter';
import { MeterCard } from './MeterCard';

interface StaleMetersSectionProps {
  meters: MeterDevice[];
  timeScale: TimeScale;
}

export function StaleMetersSection({
  meters,
  timeScale,
}: StaleMetersSectionProps) {
  if (meters.length === 0) {
    return null;
  }

  return (
    <section className="mt-8" aria-label="Stale meters">
      <div className="mb-3">
        <h2
          className="flex items-center gap-2 text-lg font-semibold"
          style={{ color: 'var(--text-stale)' }}
        >
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          未更新のメーター
        </h2>
        <p className="mt-0.5 text-xs" style={{ color: 'var(--text-stale)' }}>
          1週間以上更新されていないデバイス
        </p>
      </div>

      <div
        className="rounded-lg border p-4"
        style={{
          backgroundColor: 'var(--bg-stale-section)',
          borderColor: 'var(--border-stale)',
        }}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {meters.map((meter) => (
            <MeterCard
              key={meter.device_id}
              meter={meter}
              isStale
              history={[]}
              timeScale={timeScale}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
