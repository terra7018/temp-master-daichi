import { Contrast, Moon, Palette, Sun } from 'lucide-react';
import {
  THEME_OPTIONS,
  useTheme,
  type ThemeId,
} from '../theme/ThemeContext';

function ThemeIcon({ theme }: { theme: ThemeId }) {
  switch (theme) {
    case 'light':
      return <Sun className="h-4 w-4" aria-hidden="true" />;
    case 'dark':
      return <Moon className="h-4 w-4" aria-hidden="true" />;
    case 'sepia':
      return <Palette className="h-4 w-4" aria-hidden="true" />;
    case 'high-contrast':
      return <Contrast className="h-4 w-4" aria-hidden="true" />;
  }
}

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor="theme-select"
        className="flex items-center gap-1.5 text-sm font-medium"
        style={{ color: 'var(--text-secondary)' }}
      >
        <ThemeIcon theme={theme} />
        <span className="sr-only sm:not-sr-only">Theme</span>
      </label>
      <select
        id="theme-select"
        aria-label="Theme"
        value={theme}
        onChange={(e) => setTheme(e.target.value as ThemeId)}
        className="rounded-md border px-2.5 py-1.5 text-sm font-medium focus:outline-none focus:ring-2"
        style={{
          backgroundColor: 'var(--bg-input)',
          color: 'var(--text-primary)',
          borderColor: 'var(--border-strong)',
        }}
      >
        {THEME_OPTIONS.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
