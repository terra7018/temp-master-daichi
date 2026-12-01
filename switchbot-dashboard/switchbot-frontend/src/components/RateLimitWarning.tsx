import type { StatusResponse } from '../api/types'
import styles from './Alert.module.css'

interface RateLimitWarningProps {
  status: Pick<StatusResponse, 'is_rate_limited' | 'backoff_remaining'>
}

/** SwitchBot API のレート制限中のみ表示する */
export function RateLimitWarning({ status }: RateLimitWarningProps) {
  if (!status.is_rate_limited) return null
  const remaining = status.backoff_remaining || 0
  return (
    <div className={styles.warning} role="alert" data-testid="rate-limit-warning">
      <span>
        <strong>Rate Limited.</strong> SwitchBot API rate limit reached. Retry in {remaining} seconds.
      </span>
    </div>
  )
}
