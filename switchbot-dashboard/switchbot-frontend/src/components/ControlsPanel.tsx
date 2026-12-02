import { Download, RefreshCw } from 'lucide-react';
import { TIME_SCALE_OPTIONS } from '../constants/meters';
import type { TimeScale } from '../types/meter';

interface ControlsPanelProps {
  timeScale: TimeScale;
  onTimeScaleChange: (scale: TimeScale) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  onBackup: () => void;
  isDownloadingBackup: boolean;
}

export function ControlsPanel({
  timeScale,
  onTimeScaleChange,
  onRefresh,
  isRefreshing,
  onBackup,
  isDownloadingBackup,
}: ControlsPanelProps) {
  return (
    <section
      aria-label="Dashboard controls"
      className="mb-4 rounded-lg border p-4 shadow-xs"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      }}
    >
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label
            htmlFor="time-scale-select"
            className="text-sm font-semibold"
            style={{ color: 'var(--text-secondary)' }}
          >
            Time Range:
          </label>
          <select
            id="time-scale-select"
            value={timeScale}
            onChange={(e) => onTimeScaleChange(e.target.value as TimeScale)}
            className="rounded-md border px-3 py-1.5 text-sm font-medium focus:outline-none focus:ring-2"
            style={{
              backgroundColor: 'var(--bg-input)',
              color: 'var(--text-primary)',
              borderColor: 'var(--border-strong)',
            }}
          >
            {TIME_SCALE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          id="btn-refresh"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-semibold transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--text-on-accent)',
          }}
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          {isRefreshing ? 'Refreshing...' : 'Refresh Data'}
        </button>

        <button
          type="button"
          id="btn-backup"
          onClick={onBackup}
          disabled={isDownloadingBackup}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-1.5 text-sm font-medium transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
          style={{
            backgroundColor: 'var(--bg-button-secondary)',
            color: 'var(--text-primary)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          {isDownloadingBackup ? 'Downloading...' : 'Download Backup'}
        </button>
      </div>
    </section>
  );
}
