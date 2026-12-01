import type { Meter, TimeScale } from '../api/types'
import { useMeterHistory } from '../hooks/useMeterHistory'
import { getDisplayName } from '../lib/meters'
import { MeterChart } from './MeterChart'
import styles from './MeterCard.module.css'

interface MeterCardProps {
  meter: Meter
  timeScale: TimeScale
  /** 7日以上未更新のメーター。履歴は取得しない */
  isStale?: boolean
}

function hasValue(value: number | null | undefined): value is number {
  return value !== null && value !== undefined
}

export function MeterCard({ meter, timeScale, isStale = false }: MeterCardProps) {
  const displayName = getDisplayName(meter.device_name)
  const historyQuery = useMeterHistory(meter.device_id, timeScale, !isStale)

  return (
    <article className={styles.card} data-testid="meter-card" data-device-id={meter.device_id}>
      <header className={styles.header}>
        <div className={styles.title}>
          <strong>{displayName}</strong>
          {isStale && <span className={styles.staleBadge}>7日以上未更新</span>}
        </div>
        <span className={styles.typeTag}>{meter.device_type}</span>
      </header>

      <div className={styles.body}>
        <div className={styles.stats}>
          {hasValue(meter.current_temperature) && (
            <span className={`${styles.badge} ${styles.temperature}`} title="温度">
              {meter.current_temperature}°C
            </span>
          )}
          {hasValue(meter.current_humidity) && (
            <span className={`${styles.badge} ${styles.humidity}`} title="湿度">
              {meter.current_humidity}%
            </span>
          )}
          {hasValue(meter.battery) && (
            <span className={`${styles.badge} ${styles.battery}`} title="バッテリー">
              {meter.battery}%
            </span>
          )}
        </div>

        {isStale ? (
          <p className={styles.staleNote}>履歴データの取得対象外</p>
        ) : historyQuery.isError ? (
          <p className={styles.chartMessage}>履歴データを取得できませんでした</p>
        ) : historyQuery.data ? (
          <MeterChart history={historyQuery.data} timeScale={timeScale} label={displayName} />
        ) : (
          <div className={styles.chartPlaceholder} aria-busy="true" />
        )}

        {meter.last_updated ? (
          <p className={styles.lastUpdated}>
            Last updated: {new Date(meter.last_updated).toLocaleString()}
          </p>
        ) : (
          isStale && <p className={styles.staleNote}>値がありません（データ未受信）</p>
        )}
      </div>
    </article>
  )
}
