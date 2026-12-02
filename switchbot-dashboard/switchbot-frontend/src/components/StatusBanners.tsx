import { AlertCircle, AlertTriangle, Info, Loader2 } from 'lucide-react';
import type { StatusResponse } from '../types/meter';

interface StatusBannersProps {
  status: StatusResponse | null;
  lastRefreshTime: string | null;
  loading: boolean;
  error: string | null;
}

export function StatusBanners({
  status,
  lastRefreshTime,
  loading,
  error,
}: StatusBannersProps) {
  const count = status?.meters_count ?? 0;
  const noun = count === 1 ? 'meter' : 'meters';

  return (
    <div className="space-y-3 mb-4">
      {status && (
        <div
          id="status-bar"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-4 py-3 text-sm"
          style={{
            backgroundColor: 'var(--bg-info)',
            borderColor: 'var(--border-info)',
            color: 'var(--text-info)',
          }}
        >
          <span id="status-meters-count" className="inline-flex items-center gap-2 font-medium">
            <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
            Monitoring {count} {noun}
          </span>
          {lastRefreshTime && (
            <span id="status-last-refresh" className="text-xs sm:text-sm opacity-90">
              Last refresh: {lastRefreshTime}
            </span>
          )}
        </div>
      )}

      {status?.is_rate_limited && (
        <div
          id="rate-limit-warning"
          role="alert"
          className="flex items-start gap-2 rounded-lg border px-4 py-3 text-sm"
          style={{
            backgroundColor: 'var(--bg-warning)',
            borderColor: 'var(--border-warning)',
            color: 'var(--text-warning)',
          }}
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <strong>Rate Limited.</strong>{' '}
            <span id="rate-limit-text">
              SwitchBot API rate limit reached. Retry in {status.backoff_remaining || 0} seconds.
            </span>
          </div>
        </div>
      )}

      {loading && (
        <div
          id="loading"
          className="flex flex-col items-center justify-center gap-2 py-12 text-sm"
          style={{ color: 'var(--text-muted)' }}
        >
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
          <p>Loading temperature data...</p>
        </div>
      )}

      {error && (
        <div
          id="error"
          role="alert"
          className="flex items-start gap-2 rounded-lg border px-4 py-3 text-sm"
          style={{
            backgroundColor: 'var(--bg-danger)',
            borderColor: 'var(--border-danger)',
            color: 'var(--text-danger)',
          }}
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <strong>Error.</strong> <span id="error-text">{error}</span>
          </div>
        </div>
      )}
    </div>
  );
}
