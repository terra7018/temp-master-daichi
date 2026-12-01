import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ThemeContext, type ThemeContextValue } from './ThemeContext'
import {
  DARK_MEDIA_QUERY,
  applyTheme,
  readStoredPreference,
  resolveTheme,
  storePreference,
  systemPrefersDark,
  type ThemePreference,
} from './theme'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(readStoredPreference)
  const [prefersDark, setPrefersDark] = useState<boolean>(systemPrefersDark)
  const stateRef = useRef({ preference, prefersDark })
  useLayoutEffect(() => {
    stateRef.current = { preference, prefersDark }
  }, [preference, prefersDark])

  // data-theme は state 更新より前に同期的に書き換える。
  // 子コンポーネント（MeterChart）が再描画時に CSS 変数を読むため、effect での反映では1フレーム遅れる。
  useEffect(() => {
    const media = window.matchMedia(DARK_MEDIA_QUERY)
    const onChange = (event: MediaQueryListEvent) => {
      const current = stateRef.current.preference
      applyTheme(current, resolveTheme(current, event.matches))
      setPrefersDark(event.matches)
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const resolvedTheme = resolveTheme(preference, prefersDark)

  // 初回マウント時やインラインスクリプトとの差分を補正する
  useEffect(() => {
    applyTheme(preference, resolvedTheme)
  }, [preference, resolvedTheme])

  const setPreference = useCallback((next: ThemePreference) => {
    applyTheme(next, resolveTheme(next, stateRef.current.prefersDark))
    storePreference(next)
    setPreferenceState(next)
  }, [])

  const value = useMemo<ThemeContextValue>(
    () => ({ preference, resolvedTheme, setPreference }),
    [preference, resolvedTheme, setPreference],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
