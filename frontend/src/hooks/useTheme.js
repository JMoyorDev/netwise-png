import { useState, useEffect } from 'react'

const STORAGE_KEY = 'netwise_theme'
const LIGHT = 'light'
const DARK  = 'dark'

/** Apply the theme attribute to <html> immediately — called both from the
 *  main.jsx IIFE and from the hook so there is never a mismatch. */
function applyTheme(theme) {
  if (theme === DARK) {
    document.documentElement.setAttribute('data-theme', DARK)
  } else {
    document.documentElement.removeAttribute('data-theme')
  }
}

export function useTheme() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY) || LIGHT
    // Apply immediately during initialisation (synchronous) so the
    // correct theme is in place before the first paint.
    applyTheme(saved)
    return saved
  })

  useEffect(() => {
    applyTheme(theme)
    localStorage.setItem(STORAGE_KEY, theme)
    window.dispatchEvent(new CustomEvent('netwise-theme-change', { detail: theme }))
  }, [theme])

  useEffect(() => {
    function handleThemeChange(event) {
      if (event.detail === LIGHT || event.detail === DARK) setTheme(event.detail)
    }
    window.addEventListener('netwise-theme-change', handleThemeChange)
    return () => window.removeEventListener('netwise-theme-change', handleThemeChange)
  }, [])

  function toggle() {
    setTheme(t => (t === DARK ? LIGHT : DARK))
  }

  return { theme, toggle, isDark: theme === DARK }
}
