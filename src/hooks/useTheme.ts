import { useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage';

export type Theme = 'light' | 'dark';

function systemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Manages the light/dark theme: persists the choice, defaults to the OS
 * preference on first visit, and reflects it onto <html data-theme> so the CSS
 * variables in index.css switch. An inline script in index.html applies the
 * same value before first paint to avoid a flash.
 */
export function useTheme() {
  const [theme, setTheme] = useLocalStorage<Theme>('weather:theme', systemTheme());

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return {
    theme,
    toggle: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
  };
}
