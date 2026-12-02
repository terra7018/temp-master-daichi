import type { TimeScale } from '../lib/api'

const TIME_SCALE_OPTIONS: { value: TimeScale; label: string }[] = [
  { value: 'hour', label: 'Last Hour' },
  { value: 'day', label: 'Last 24 Hours' },
  { value: 'week', label: 'Last 7 Days' },
  { value: 'month', label: 'Last 30 Days' },
  { value: 'year', label: 'Last Year' },
]

interface ControlsProps {
  timeScale: TimeScale
  onTimeScaleChange: (timeScale: TimeScale) => void
  onRefresh: () => void
  isRefreshing: boolean
  onDownloadBackup: () => void
  isDownloading: boolean
}

const buttonBase =
  'inline-flex h-9 cursor-pointer items-center rounded-md px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60'

export function Controls({
  timeScale,
  onTimeScaleChange,
  onRefresh,
  isRefreshing,
  onDownloadBackup,
  isDownloading,
}: ControlsProps) {
  return (
    <section className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-4">
      <label className="mr-4 flex items-center gap-2 text-sm font-medium">
        Time Range:
        <select
          value={timeScale}
          onChange={(e) => onTimeScaleChange(e.target.value as TimeScale)}
          className="h-9 rounded-md border border-border bg-input px-3 text-sm text-foreground"
        >
          {TIME_SCALE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        onClick={onRefresh}
        disabled={isRefreshing}
        className={`${buttonBase} bg-primary text-primary-foreground hover:bg-primary/90`}
      >
        {isRefreshing ? 'Refreshing...' : 'Refresh Data'}
      </button>
      <button
        type="button"
        onClick={onDownloadBackup}
        disabled={isDownloading}
        className={`${buttonBase} border border-border bg-card text-foreground hover:bg-muted`}
      >
        {isDownloading ? 'Downloading...' : 'Download Backup'}
      </button>
    </section>
  )
}
