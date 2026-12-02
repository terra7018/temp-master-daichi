import type { StatusResponse } from '../lib/api'
import { formatClock } from '../lib/meters'

interface Props {
  status: StatusResponse | undefined
  lastRefreshAt: number
}

export function StatusBar({ status, lastRefreshAt }: Props) {
  if (!status) return null
  const count = status.meters_count || 0

  return (
    <div className="space-y-3">
      <div
        data-testid="status-bar"
        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-info-border bg-info-surface px-4 py-2.5 text-sm"
      >
        <span>
          Monitoring {count} {count === 1 ? 'meter' : 'meters'}
        </span>
        {lastRefreshAt > 0 && (
          <span className="text-muted-foreground">Last refresh: {formatClock(lastRefreshAt)}</span>
        )}
      </div>
      {status.is_rate_limited && (
        <div
          role="alert"
          className="rounded-lg border border-warning-border bg-warning-surface px-4 py-2.5 text-sm text-warning"
        >
          <strong>Rate Limited.</strong> SwitchBot API rate limit reached. Retry in{' '}
          {status.backoff_remaining || 0} seconds.
        </div>
      )}
    </div>
  )
}

export function ConnectionBadge({ connected }: { connected: boolean }) {
  return (
    <span
      data-testid="connection-status"
      className={
        connected
          ? 'inline-flex items-center gap-1.5 rounded-full border border-success/40 bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success'
          : 'inline-flex items-center gap-1.5 rounded-full border border-danger/40 bg-danger/10 px-2.5 py-0.5 text-xs font-medium text-danger'
      }
    >
      <span
        aria-hidden="true"
        className={connected ? 'size-2 rounded-full bg-success' : 'size-2 rounded-full bg-danger'}
      />
      {connected ? 'Connected' : 'Disconnected'}
    </span>
  )
}
