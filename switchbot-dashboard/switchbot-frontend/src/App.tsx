import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { describeError, downloadBackup, triggerRefresh } from './api/client'
import type { TimeScale } from './api/types'
import { ControlsPanel } from './components/ControlsPanel'
import { ErrorAlert } from './components/ErrorAlert'
import { MeterCard } from './components/MeterCard'
import { Navbar, type ConnectionState } from './components/Navbar'
import { RateLimitWarning } from './components/RateLimitWarning'
import { StaleMetersSection } from './components/StaleMetersSection'
import { StatusBar } from './components/StatusBar'
import { queryKeys } from './hooks/queryKeys'
import { useDashboardData } from './hooks/useDashboardData'
import { partitionMeters } from './lib/meters'
import styles from './App.module.css'

export default function App() {
  const queryClient = useQueryClient()
  const [timeScale, setTimeScale] = useState<TimeScale>('day')
  // Refresh / Backup 操作のエラー。ポーリング成功で消えないよう、次の操作か手動で閉じるまで保持する
  const [actionError, setActionError] = useState<string | null>(null)

  const { meters, status, isLoading, error, lastRefreshAt, metersUpdatedAt } = useDashboardData()
  // stale 判定の基準時刻は /api/meters の最終取得時刻とし、ポーリングごとに判定をやり直す
  const { active, stale } = useMemo(
    () => partitionMeters(meters, metersUpdatedAt),
    [meters, metersUpdatedAt],
  )

  const refreshMutation = useMutation({
    mutationFn: triggerRefresh,
    onMutate: () => setActionError(null),
    onError: (err) => setActionError(`Failed to refresh: ${describeError(err)}`),
    // 成否にかかわらず最新の一覧・ステータス・履歴を取り直す（旧実装と同じ挙動）
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.all }),
  })

  const backupMutation = useMutation({
    mutationFn: downloadBackup,
    onMutate: () => setActionError(null),
    onError: (err) => setActionError(`Failed to download backup: ${describeError(err)}`),
  })

  const connection: ConnectionState = error ? 'disconnected' : isLoading ? 'connecting' : 'connected'
  const fetchErrorMessage = error ? `${error.label}: ${describeError(error.cause)}` : null

  return (
    <>
      <Navbar connection={connection} />
      <main className={styles.main}>
        <ControlsPanel
          timeScale={timeScale}
          onTimeScaleChange={setTimeScale}
          onRefresh={() => refreshMutation.mutate()}
          isRefreshing={refreshMutation.isPending}
          onBackup={() => backupMutation.mutate()}
          isBackingUp={backupMutation.isPending}
        />

        {status && <StatusBar metersCount={status.meters_count || 0} lastRefreshAt={lastRefreshAt} />}
        {status && <RateLimitWarning status={status} />}

        {isLoading && !error && <p className={styles.loading}>Loading temperature data...</p>}
        {fetchErrorMessage && <ErrorAlert message={fetchErrorMessage} />}
        {actionError && <ErrorAlert message={actionError} onDismiss={() => setActionError(null)} />}

        {active.length > 0 && (
          <div className="meter-grid" data-testid="active-meters">
            {active.map((meter) => (
              <MeterCard key={meter.device_id} meter={meter} timeScale={timeScale} />
            ))}
          </div>
        )}
        <StaleMetersSection meters={stale} timeScale={timeScale} />

        <footer className={styles.footer}>Temp Master Dashboard v2.0 - Built with React + Vite</footer>
      </main>
    </>
  )
}
