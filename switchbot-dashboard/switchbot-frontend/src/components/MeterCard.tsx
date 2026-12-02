import type { UseQueryResult } from '@tanstack/react-query'
import { getDisplayName } from '../config/displayNames'
import type { Meter, MeterHistoryResponse, TimeScale } from '../lib/api'
import { describeError } from '../lib/api'
import { MeterChart } from './MeterChart'

interface MeterCardProps {
  meter: Meter
  stale?: boolean
  history?: UseQueryResult<MeterHistoryResponse>
  timeScale: TimeScale
}

function Stat({ value, unit, className, label }: { value: number | null; unit: string; className: string; label: string }) {
  if (value === null || value === undefined) return null
  return (
    <span className={`rounded px-2 py-1 text-sm font-semibold ${className}`} title={label}>
      {value}
      {unit}
    </span>
  )
}

function ChartArea({ history, timeScale }: { history?: UseQueryResult<MeterHistoryResponse>; timeScale: TimeScale }) {
  if (!history || history.isPending) {
    return <p className="flex h-full items-center justify-center text-sm text-muted-foreground">Loading chart...</p>
  }
  if (history.isError) {
    return (
      <p className="flex h-full items-center justify-center px-4 text-center text-sm text-danger">
        Failed to load history: {describeError(history.error)}
      </p>
    )
  }
  if (history.data.history.length === 0) {
    return <p className="flex h-full items-center justify-center text-sm text-muted-foreground">No data in this range</p>
  }
  return <MeterChart history={history.data.history} timeScale={timeScale} />
}

export function MeterCard({ meter, stale = false, history, timeScale }: MeterCardProps) {
  return (
    <article
      data-testid="meter-card"
      data-device-id={meter.device_id}
      className="flex flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-sm"
    >
      <header className="flex items-center justify-between gap-2 border-b border-border bg-card-header px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <strong className="font-semibold">{getDisplayName(meter.device_name)}</strong>
          {stale && (
            <span className="rounded bg-warning px-1.5 py-0.5 text-xs font-semibold text-warning-foreground">
              7日以上未更新
            </span>
          )}
        </div>
        <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
          {meter.device_type}
        </span>
      </header>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap gap-1.5">
          <Stat value={meter.current_temperature} unit="°C" label="Temperature" className="bg-temperature text-temperature-foreground" />
          <Stat value={meter.current_humidity} unit="%" label="Humidity" className="bg-humidity text-humidity-foreground" />
          <Stat value={meter.battery} unit="%" label="Battery" className="bg-success text-success-foreground" />
        </div>
        {stale ? (
          <p className="text-sm text-warning-soft-foreground">履歴データの取得対象外</p>
        ) : (
          <div className="h-[200px]" data-testid="meter-chart">
            <ChartArea history={history} timeScale={timeScale} />
          </div>
        )}
        {meter.last_updated ? (
          <p className="mt-auto text-xs text-muted-foreground">
            Last updated: {new Date(meter.last_updated).toLocaleString()}
          </p>
        ) : (
          stale && <p className="text-sm text-warning-soft-foreground">値がありません（データ未受信）</p>
        )}
      </div>
    </article>
  )
}
