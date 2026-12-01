import { formatClock } from '../lib/format'
import styles from './Alert.module.css'

interface StatusBarProps {
  metersCount: number
  /** 最終取得時刻（ms）。0 のときは未取得 */
  lastRefreshAt: number
}

export function StatusBar({ metersCount, lastRefreshAt }: StatusBarProps) {
  const noun = metersCount === 1 ? 'meter' : 'meters'
  return (
    <div className={styles.info} data-testid="status-bar">
      <span>
        Monitoring {metersCount} {noun}
      </span>
      {lastRefreshAt > 0 && <span>Last refresh: {formatClock(new Date(lastRefreshAt))}</span>}
    </div>
  )
}
