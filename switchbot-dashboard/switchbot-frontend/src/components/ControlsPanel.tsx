import type { TimeScale } from '../api/types'
import styles from './ControlsPanel.module.css'

const TIME_SCALE_OPTIONS: ReadonlyArray<{ value: TimeScale; label: string }> = [
  { value: 'hour', label: 'Last Hour' },
  { value: 'day', label: 'Last 24 Hours' },
  { value: 'week', label: 'Last 7 Days' },
  { value: 'month', label: 'Last 30 Days' },
  { value: 'year', label: 'Last Year' },
]

interface ControlsPanelProps {
  timeScale: TimeScale
  onTimeScaleChange: (timeScale: TimeScale) => void
  onRefresh: () => void
  isRefreshing: boolean
  onBackup: () => void
  isBackingUp: boolean
}

export function ControlsPanel({
  timeScale,
  onTimeScaleChange,
  onRefresh,
  isRefreshing,
  onBackup,
  isBackingUp,
}: ControlsPanelProps) {
  return (
    <section className={styles.panel} aria-label="表示設定と操作">
      <label className={styles.field}>
        <span className={styles.label}>Time Range:</span>
        <select
          className={styles.select}
          value={timeScale}
          onChange={(e) => onTimeScaleChange(e.target.value as TimeScale)}
          data-testid="time-scale-select"
        >
          {TIME_SCALE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={onRefresh} disabled={isRefreshing}>
          {isRefreshing ? 'Refreshing...' : 'Refresh Data'}
        </button>
        <button type="button" className={styles.secondary} onClick={onBackup} disabled={isBackingUp}>
          {isBackingUp ? 'Downloading...' : 'Download Backup'}
        </button>
      </div>
    </section>
  )
}
