import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { ThemeContext } from './ThemeContext'
import { getInitialTheme, readChartColors, THEME_STORAGE_KEY, type ChartColors, type Theme } from './themes'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme)
  const [chartColors, setChartColors] = useState<ChartColors>(readChartColors)

  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    setChartColors(readChartColors())
  }, [theme])

  const setTheme = useCallback((next: Theme) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Persisting is best-effort.
    }
    setThemeState(next)
  }, [])

  const value = useMemo(() => ({ theme, setTheme, chartColors }), [theme, setTheme, chartColors])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
