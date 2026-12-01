import styles from './Alert.module.css'

interface ErrorAlertProps {
  message: string
  onDismiss?: () => void
}

export function ErrorAlert({ message, onDismiss }: ErrorAlertProps) {
  return (
    <div className={styles.danger} role="alert" data-testid="error-alert">
      <span>
        <strong>Error.</strong> {message}
      </span>
      {onDismiss && (
        <button type="button" className={styles.dismiss} onClick={onDismiss} aria-label="エラーを閉じる">
          ×
        </button>
      )}
    </div>
  )
}
