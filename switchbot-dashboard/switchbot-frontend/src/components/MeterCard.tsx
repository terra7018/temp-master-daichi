import { getDisplayName } from '../constants/meters';
import type { MeterDevice, MeterReading, TimeScale } from '../types/meter';
import { MeterChart } from './MeterChart';

interface MeterCardProps {
  meter: MeterDevice;
  isStale: boolean;
  history: MeterReading[];
  timeScale: TimeScale;
}

export function MeterCard({
  meter,
  isStale,
  history,
  timeScale,
}: MeterCardProps) {
  const displayName = getDisplayName(meter.device_name);

  return (
    <article
      className="flex flex-col overflow-hidden rounded-lg border shadow-xs"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      }}
    >
      <div
        className="flex items-center justify-between gap-2 border-b px-4 py-2.5"
        style={{
          backgroundColor: 'var(--bg-surface-header)',
          borderColor: 'var(--border-default)',
        }}
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <h2
            className="truncate text-sm font-bold"
            style={{ color: 'var(--text-primary)' }}
          >
            {displayName}
          </h2>
          {isStale && (
            <span
              className="rounded px-2 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--badge-stale-bg)',
                color: 'var(--badge-stale-text)',
              }}
            >
              7日以上未更新
            </span>
          )}
        </div>
        <span
          className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
          style={{
            backgroundColor: 'var(--badge-type-bg)',
            color: 'var(--badge-type-text)',
          }}
        >
          {meter.device_type}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          {meter.current_temperature !== null &&
            meter.current_temperature !== undefined && (
              <span
                className="rounded px-2.5 py-1 text-sm font-semibold"
                style={{
                  backgroundColor: 'var(--badge-temp-bg)',
                  color: 'var(--badge-temp-text)',
                }}
              >
                {meter.current_temperature}°C
              </span>
            )}
          {meter.current_humidity !== null &&
            meter.current_humidity !== undefined && (
              <span
                className="rounded px-2.5 py-1 text-sm font-semibold"
                style={{
                  backgroundColor: 'var(--badge-humidity-bg)',
                  color: 'var(--badge-humidity-text)',
                }}
              >
                {meter.current_humidity}%
              </span>
            )}
          {meter.battery !== null && meter.battery !== undefined && (
            <span
              className="rounded px-2.5 py-1 text-sm font-semibold"
              style={{
                backgroundColor: 'var(--badge-battery-bg)',
                color: 'var(--badge-battery-text)',
              }}
            >
              {meter.battery}%
            </span>
          )}
        </div>

        {isStale ? (
          <p className="text-sm" style={{ color: 'var(--text-stale)' }}>
            履歴データの取得対象外
          </p>
        ) : (
          <MeterChart history={history} timeScale={timeScale} />
        )}

        {meter.last_updated ? (
          <p
            className="mt-2.5 text-xs"
            style={{ color: 'var(--text-muted)' }}
          >
            Last updated: {new Date(meter.last_updated).toLocaleString()}
          </p>
        ) : isStale ? (
          <p className="mt-2 text-xs" style={{ color: 'var(--text-stale)' }}>
            値がありません（データ未受信）
          </p>
        ) : null}
      </div>
    </article>
  );
}
