export const THEMES = ['light', 'dark', 'industrial'] as const
export type Theme = (typeof THEMES)[number]

export const THEME_LABELS: Record<Theme, string> = {
  light: 'Light',
  dark: 'Dark',
  industrial: 'Industrial',
}

export const THEME_STORAGE_KEY = 'temp-master-theme'

export function isTheme(value: unknown): value is Theme {
  return typeof value === 'string' && (THEMES as readonly string[]).includes(value)
}

export function getInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    if (isTheme(stored)) return stored
  } catch {
    // localStorage unavailable (e.g. privacy mode)
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export interface ChartColors {
  temperature: string
  humidity: string
  grid: string
  axis: string
  tooltipBackground: string
  tooltipBorder: string
  tooltipText: string
}

function cssVar(styles: CSSStyleDeclaration, name: string): string {
  return styles.getPropertyValue(name).trim()
}

/** Reads the chart palette from the CSS variables of the active `data-theme`. */
export function readChartColors(): ChartColors {
  const styles = getComputedStyle(document.documentElement)
  return {
    temperature: cssVar(styles, '--chart-temperature'),
    humidity: cssVar(styles, '--chart-humidity'),
    grid: cssVar(styles, '--chart-grid'),
    axis: cssVar(styles, '--chart-axis'),
    tooltipBackground: cssVar(styles, '--card'),
    tooltipBorder: cssVar(styles, '--border'),
    tooltipText: cssVar(styles, '--foreground'),
  }
}
