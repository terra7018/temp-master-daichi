import type { Meter, TimeScale } from '../lib/api'
import { getDisplayName } from '../config/displayNames'
import type { HistoryState } from '../hooks/useDashboardData'
import { Card } from './ui/Card'
import { Badge } from './ui/Badge'
import { MeterChart } from './MeterChart'

interface Props {
  meter: Meter
  timeScale: TimeScale
  history?: HistoryState
  stale?: boolean
}

const hasValue = (v: number | null | undefined): v is number => v !== null && v !== undefined

export function MeterCard({ meter, timeScale, history, stale = false }: Props) {
  return (
    <Card data-testid="meter-card" className="flex flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold">{getDisplayName(meter.device_name)}</h3>
          {stale && <Badge variant="warning">7日以上未更新</Badge>}
        </div>
        <Badge>{meter.device_type}</Badge>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap gap-2">
          {hasValue(meter.current_temperature) && (
            <Badge variant="temperature" className="text-sm" title="Temperature">
              {meter.current_temperature}°C
            </Badge>
          )}
          {hasValue(meter.current_humidity) && (
            <Badge variant="humidity" className="text-sm" title="Humidity">
              {meter.current_humidity}%
            </Badge>
          )}
          {hasValue(meter.battery) && (
            <Badge variant="battery" className="text-sm" title="Battery">
              {meter.battery}%
            </Badge>
          )}
        </div>

        {stale ? (
          <p className="text-sm text-warning">履歴データの取得対象外</p>
        ) : (
          <MeterChart
            deviceId={meter.device_id}
            history={history?.data}
            isPending={history?.isPending ?? true}
            isError={history?.isError ?? false}
            timeScale={timeScale}
          />
        )}

        {meter.last_updated ? (
          <p className="mt-auto text-xs text-muted-foreground">
            Last updated: {new Date(meter.last_updated).toLocaleString()}
          </p>
        ) : (
          stale && <p className="text-sm text-warning">値がありません（データ未受信）</p>
        )}
      </div>
    </Card>
  )
}
