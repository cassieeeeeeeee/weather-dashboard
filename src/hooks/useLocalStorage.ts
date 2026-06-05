import { useEffect, useState } from 'react';

/**
 * Like useState, but persisted to localStorage under `key`. Reads the stored
 * value once on init and writes it back whenever it changes. Falls back to
 * `initial` if storage is unavailable or holds invalid JSON.
 */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw != null ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore write failures (private mode / quota exceeded)
    }
  }, [key, value]);

  return [value, setValue] as const;
}
