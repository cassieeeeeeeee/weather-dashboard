import { useEffect, useState } from 'react';

/**
 * Returns a copy of `value` that only updates after `delay` ms have passed
 * without it changing. Used to avoid firing an API call on every keystroke.
 */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id); // cancel if value changes before the delay
  }, [value, delay]);

  return debounced;
}
