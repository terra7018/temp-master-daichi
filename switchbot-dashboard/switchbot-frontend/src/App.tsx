import { useMemo, useState } from 'react'
import type { TimeScale } from './lib/api'
import { partitionMeters } from './lib/meters'
import { useMeterHistories, useMeters, useStatus } from './hooks/useDashboardData'
import { Card } from './components/ui/Card'
import { BackupButton } from './components/BackupButton'
import { MeterGrid } from './components/MeterGrid'
import { RefreshButton } from './components/RefreshButton'
import { StaleMetersSection } from './components/StaleMetersSection'
import { ConnectionBadge, StatusBar } from './components/StatusBar'
import { ThemeSwitcher } from './components/ThemeSwitcher'
import { TimeScaleSelector } from './components/TimeScaleSelector'

export default function App() {
  const [timeScale, setTimeScale] = useState<TimeScale>('day')
  const [actionError, setActionError] = useState<string | null>(null)

  const metersQuery = useMeters()
  const statusQuery = useStatus()

  const { active, stale } = useMemo(
    () => partitionMeters(metersQuery.data?.meters ?? []),
    [metersQuery.data],
  )
  const histories = useMeterHistories(active, timeScale)

  const queryError = metersQuery.error ?? statusQuery.error
  const connected = !queryError && metersQuery.isSuccess
  const errorMessage = queryError?.message ?? actionError
  const lastRefreshAt = Math.max(metersQuery.dataUpdatedAt, statusQuery.dataUpdatedAt)

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-border bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <a href="/" className="text-lg font-bold tracking-tight">
            Temp Master Dashboard
          </a>
          <div className="flex items-center gap-3">
            <ThemeSwitcher />
            <ConnectionBadge connected={connected} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-screen-2xl space-y-4 px-4 py-6">
        <Card className="flex flex-wrap items-center gap-3 p-4">
          <TimeScaleSelector value={timeScale} onChange={setTimeScale} />
          <div className="flex gap-2">
            <RefreshButton onError={setActionError} />
            <BackupButton onError={setActionError} />
          </div>
        </Card>

        <StatusBar status={statusQuery.data} lastRefreshAt={lastRefreshAt} />

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-lg border border-danger/40 bg-danger-surface px-4 py-2.5 text-sm text-danger"
          >
            <span>
              <strong>Error.</strong> {errorMessage}
            </span>
            {!queryError && (
              <button
                type="button"
                aria-label="Dismiss error"
                onClick={() => setActionError(null)}
                className="text-danger/80 hover:text-danger"
              >
                ×
              </button>
            )}
          </div>
        )}

        {metersQuery.isPending && !queryError && (
          <p className="py-10 text-center text-muted-foreground">Loading temperature data...</p>
        )}

        <MeterGrid meters={active} timeScale={timeScale} histories={histories} />
        <StaleMetersSection meters={stale} timeScale={timeScale} />
      </main>

      <footer className="py-6 text-center text-xs text-muted-foreground">
        Temp Master Dashboard v2.0 - Built with React + Vite
      </footer>
    </div>
  )
}
