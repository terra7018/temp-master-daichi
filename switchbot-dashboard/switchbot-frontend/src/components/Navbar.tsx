import { THEME_OPTIONS, type ThemePreference } from '../theme/theme'
import { useTheme } from '../theme/useTheme'
import styles from './Navbar.module.css'

export type ConnectionState = 'connecting' | 'connected' | 'disconnected'

const CONNECTION_LABELS: Record<ConnectionState, string> = {
  connecting: 'Connecting...',
  connected: 'Connected',
  disconnected: 'Disconnected',
}

interface NavbarProps {
  connection: ConnectionState
}

export function Navbar({ connection }: NavbarProps) {
  const { preference, setPreference } = useTheme()

  return (
    <header className={styles.navbar}>
      <div className={styles.inner}>
        <a className={styles.brand} href="/">
          Temp Master Dashboard
        </a>
        <nav className={styles.nav} aria-label="メイン">
          <a className={styles.navLinkActive} href="/" aria-current="page">
            Dashboard
          </a>
        </nav>
        <div className={styles.right}>
          <span
            className={`${styles.status} ${styles[connection]}`}
            role="status"
            data-testid="connection-status"
          >
            {CONNECTION_LABELS[connection]}
          </span>
          <label className={styles.themeLabel}>
            <span className={styles.themeLabelText}>テーマ</span>
            <select
              className={styles.themeSelect}
              aria-label="テーマ"
              value={preference}
              onChange={(e) => setPreference(e.target.value as ThemePreference)}
              data-testid="theme-select"
            >
              {THEME_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </header>
  )
}
