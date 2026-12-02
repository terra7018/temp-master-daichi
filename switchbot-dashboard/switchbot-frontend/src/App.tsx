import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  downloadBackup,
  fetchHistory,
  fetchMeters,
  fetchStatus,
  triggerRefresh,
} from './api/client';
import { ControlsPanel } from './components/ControlsPanel';
import { Footer } from './components/Footer';
import { MeterCard } from './components/MeterCard';
import { Navbar } from './components/Navbar';
import { StaleMetersSection } from './components/StaleMetersSection';
import { StatusBanners } from './components/StatusBanners';
import {
  formatClockTime,
  isStaleMeter,
  REFRESH_INTERVAL_MS,
} from './constants/meters';
import type {
  MeterDevice,
  MeterReading,
  StatusResponse,
  TimeScale,
} from './types/meter';

export function App() {
  const [meters, setMeters] = useState<MeterDevice[]>([]);
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [histories, setHistories] = useState<Record<string, MeterReading[]>>({});
  const [timeScale, setTimeScale] = useState<TimeScale>('day');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(true);
  const [lastRefreshTime, setLastRefreshTime] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDownloadingBackup, setIsDownloadingBackup] = useState(false);

  const timeScaleRef = useRef<TimeScale>(timeScale);
  timeScaleRef.current = timeScale;

  const historyAbortRef = useRef<AbortController | null>(null);

  const loadHistories = useCallback(
    async (targetMeters: MeterDevice[], scale: TimeScale) => {
      if (historyAbortRef.current) {
        historyAbortRef.current.abort();
      }
      const controller = new AbortController();
      historyAbortRef.current = controller;

      const active = targetMeters.filter((m) => !isStaleMeter(m));
      const results = await Promise.allSettled(
        active.map(async (meter) => {
          const resp = await fetchHistory(
            meter.device_id,
            scale,
            controller.signal
          );
          return [meter.device_id, resp.history ?? []] as const;
        })
      );

      if (controller.signal.aborted) {
        return;
      }

      setHistories((prev) => {
        const next: Record<string, MeterReading[]> = { ...prev };
        for (const result of results) {
          if (result.status === 'fulfilled') {
            const [deviceId, history] = result.value;
            next[deviceId] = history;
          }
        }
        return next;
      });
    },
    []
  );

  const loadDashboardData = useCallback(async () => {
    try {
      const metersResp = await fetchMeters();
      const statusResp = await fetchStatus();

      const nextMeters = metersResp.meters ?? [];
      setMeters(nextMeters);
      setStatus(statusResp);
      setLoading(false);
      setError(null);
      setConnected(true);
      setLastRefreshTime(formatClockTime(new Date()));

      void loadHistories(nextMeters, timeScaleRef.current);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setLoading(false);
      setError(`Failed to fetch data: ${message}`);
      setConnected(false);
    }
  }, [loadHistories]);

  useEffect(() => {
    void loadDashboardData();
    const timer = window.setInterval(() => {
      void loadDashboardData();
    }, REFRESH_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
      if (historyAbortRef.current) {
        historyAbortRef.current.abort();
      }
    };
  }, [loadDashboardData]);

  const handleTimeScaleChange = (nextScale: TimeScale) => {
    setTimeScale(nextScale);
    timeScaleRef.current = nextScale;
    setHistories({});
    void loadHistories(meters, nextScale);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await triggerRefresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(`Failed to refresh: ${message}`);
      setConnected(false);
    }
    await loadDashboardData();
    setIsRefreshing(false);
  };

  const handleBackup = async () => {
    setIsDownloadingBackup(true);
    try {
      await downloadBackup();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
    } finally {
      setIsDownloadingBackup(false);
    }
  };

  const { activeMeters, staleMeters } = useMemo(() => {
    const active: MeterDevice[] = [];
    const stale: MeterDevice[] = [];
    for (const meter of meters) {
      if (isStaleMeter(meter)) {
        stale.push(meter);
      } else {
        active.push(meter);
      }
    }
    return { activeMeters: active, staleMeters: stale };
  }, [meters]);

  return (
    <div className="min-h-screen">
      <Navbar connected={connected} />

      <main className="mx-auto max-w-[1600px] px-4 pt-20 pb-8 sm:px-6">
        <ControlsPanel
          timeScale={timeScale}
          onTimeScaleChange={handleTimeScaleChange}
          onRefresh={() => void handleRefresh()}
          isRefreshing={isRefreshing}
          onBackup={() => void handleBackup()}
          isDownloadingBackup={isDownloadingBackup}
        />

        <StatusBanners
          status={status}
          lastRefreshTime={lastRefreshTime}
          loading={loading}
          error={error}
        />

        <div id="meters-container">
          {activeMeters.length > 0 && (
            <section
              aria-label="Active meters"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {activeMeters.map((meter) => (
                <MeterCard
                  key={meter.device_id}
                  meter={meter}
                  isStale={false}
                  history={histories[meter.device_id] ?? []}
                  timeScale={timeScale}
                />
              ))}
            </section>
          )}

          <StaleMetersSection meters={staleMeters} timeScale={timeScale} />
        </div>

        <Footer />
      </main>
    </div>
  );
}

export default App;
