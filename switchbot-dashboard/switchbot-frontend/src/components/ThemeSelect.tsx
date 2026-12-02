import { useTheme } from '../theme/ThemeContext'
import { isTheme, THEME_LABELS, THEMES } from '../theme/themes'

export function ThemeSelect() {
  const { theme, setTheme } = useTheme()
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">Theme</span>
      <select
        value={theme}
        onChange={(e) => isTheme(e.target.value) && setTheme(e.target.value)}
        className="h-8 rounded-md border border-border bg-input px-2 text-sm text-foreground"
        aria-label="Theme"
      >
        {THEMES.map((t) => (
          <option key={t} value={t}>
            {THEME_LABELS[t]}
          </option>
        ))}
      </select>
    </label>
  )
}
