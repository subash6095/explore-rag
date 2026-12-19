import { useCallback, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'
/** localStorage key; it only ever holds "light" or "dark" (never the API key). */
export const THEME_KEY = 'theme'
const THEME_LINK_ID = 'theme-link'

function readInitialTheme(): Theme {
  const stored = localStorage.getItem(THEME_KEY)
  if (stored === 'light' || stored === 'dark') return stored
  const prefersDark = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches
  return prefersDark ? 'dark' : 'light'
}

/** Swaps the bundled PrimeReact theme stylesheet (public/themes) at runtime. */
function applyTheme(theme: Theme) {
  let link = document.getElementById(THEME_LINK_ID) as HTMLLinkElement | null
  if (!link) {
    link = document.createElement('link')
    link.id = THEME_LINK_ID
    link.rel = 'stylesheet'
    document.head.appendChild(link)
  }
  link.href = `/themes/lara-${theme}-blue.css`
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readInitialTheme)

  useEffect(() => applyTheme(theme), [theme])

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next: Theme = current === 'dark' ? 'light' : 'dark'
      localStorage.setItem(THEME_KEY, next)
      return next
    })
  }, [])

  return { theme, toggleTheme }
}
