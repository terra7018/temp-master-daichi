import { useState } from 'react'
import { Banner } from './components/Banner'
import type { ConnectionState } from './components/ConnectionBadge'
import { Controls } from './components/Controls'
import { Header } from './components/Header'
import { MeterCard } from './components/MeterCard'
import { StaleMetersSection } from './components/StaleMetersSection'
import { Toaster } from './components/Toaster'
import { useDownloadBackup, useRefreshMeters } from './hooks/useDashboardActions'
import { useMeterHistories, useMeters, useStatus } from './hooks/useDashboardData'
import { describeError, type TimeScale } from './lib/api'
import { formatClock } from './lib/format'
import { isStaleMeter } from './lib/meters'

export default function App() {
  const [timeScale, setTimeScale] = useState<TimeScale>('day')
  const metersQuery = useMeters()
  const statusQuery = useStatus()
  const refresh = useRefreshMeters()
  const backup = useDownloadBackup()

  const meters = metersQuery.data?.meters ?? []
  const now = Date.now()
  const activeMeters = meters.filter((m) => !isStaleMeter(m, now))
  const staleMeters = meters.filter((m) => isStaleMeter(m, now))
  const histories = useMeterHistories(activeMeters, timeScale)

  const connection: ConnectionState =
    metersQuery.isError || statusQuery.isError
      ? 'error'
      : metersQuery.isSuccess && statusQuery.isSuccess
        ? 'connected'
        : 'connecting'

  const status = statusQuery.data
  const loadError = metersQuery.error ?? statusQuery.error

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header connection={connection} />
      <main className="space-y-4 p-4">
        <Controls
          timeScale={timeScale}
          onTimeScaleChange={setTimeScale}
          onRefresh={() => refresh.mutate()}
          isRefreshing={refresh.isPending}
          onDownloadBackup={() => backup.mutate()}
          isDownloading={backup.isPending}
        />

        {status && (
          <Banner variant="info" testId="status-bar">
            <span>
              Monitoring {status.meters_count} {status.meters_count === 1 ? 'meter' : 'meters'}
            </span>
            <span>Last refresh: {formatClock(new Date(statusQuery.dataUpdatedAt))}</span>
          </Banner>
        )}

        {status?.is_rate_limited && (
          <Banner variant="warning" testId="rate-limit-warning">
            <span>
              <strong>Rate Limited.</strong> SwitchBot API rate limit reached. Retry in {status.backoff_remaining}{' '}
              seconds.
            </span>
          </Banner>
        )}

        {loadError && (
          <Banner variant="error" testId="error-banner">
            <span>
              <strong>Error.</strong> {metersQuery.error ? 'Failed to fetch meters' : 'Failed to fetch status'}:{' '}
              {describeError(loadError)}
            </span>
          </Banner>
        )}

        {metersQuery.isPending && <p className="py-10 text-center text-muted-foreground">Loading temperature data...</p>}

        {activeMeters.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="active-meters">
            {activeMeters.map((meter, i) => (
              <MeterCard key={meter.device_id} meter={meter} history={histories[i]} timeScale={timeScale} />
            ))}
          </div>
        )}

        <StaleMetersSection meters={staleMeters} timeScale={timeScale} />

        <footer className="pt-6 pb-4 text-center text-xs text-muted-foreground">
          Temp Master Dashboard v2.0 - Built with React + Vite
        </footer>
      </main>
      <Toaster />
    </div>
  )
}
