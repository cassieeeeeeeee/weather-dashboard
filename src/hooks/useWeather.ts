import { useEffect, useState } from 'react';
import { fetchWeather } from '../api/openMeteo';
import type { Location, Unit, Weather } from '../types';

export type WeatherStatus = 'idle' | 'loading' | 'error' | 'success';

interface UseWeatherResult {
  weather: Weather | null;
  status: WeatherStatus;
  error: string | null;
}

/**
 * Fetches weather for a location and keeps loading / error / data in sync.
 * Re-fetches whenever the location or unit changes, and aborts any in-flight
 * request when that happens (or on unmount) so stale data can't land late.
 */
export function useWeather(location: Location | null, unit: Unit): UseWeatherResult {
  const [weather, setWeather] = useState<Weather | null>(null);
  const [status, setStatus] = useState<WeatherStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!location) {
      setWeather(null);
      setStatus('idle');
      setError(null);
      return;
    }

    const controller = new AbortController();
    setStatus('loading');
    setError(null);

    (async () => {
      try {
        const data = await fetchWeather(location, unit, controller.signal);
        setWeather(data);
        setStatus('success');
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Something went wrong.');
        setStatus('error');
      }
    })();

    return () => controller.abort();
  }, [location, unit]);

  return { weather, status, error };
}
