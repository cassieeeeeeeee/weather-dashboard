import { useEffect, useState } from 'react';
import { fetchClimate } from '../api/openMeteo';
import type { Location, MonthlyAverage, Unit } from '../types';

export type ClimateStatus = 'idle' | 'loading' | 'error' | 'success';

interface UseClimateResult {
  data: MonthlyAverage[] | null;
  status: ClimateStatus;
  error: string | null;
  retry: () => void;
}

/**
 * Fetches the 12-month temperature climatology for a location. Mirrors
 * useWeather (independent loading/error state + request cancellation) but for
 * the slower historical-archive request, and exposes a retry().
 */
export function useClimate(location: Location | null, unit: Unit): UseClimateResult {
  const [data, setData] = useState<MonthlyAverage[] | null>(null);
  const [status, setStatus] = useState<ClimateStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!location) {
      setData(null);
      setStatus('idle');
      setError(null);
      return;
    }

    const controller = new AbortController();
    setStatus('loading');
    setError(null);

    (async () => {
      try {
        const months = await fetchClimate(location, unit, controller.signal);
        setData(months);
        setStatus('success');
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Something went wrong.');
        setStatus('error');
      }
    })();

    return () => controller.abort();
  }, [location, unit, attempt]);

  return { data, status, error, retry: () => setAttempt((a) => a + 1) };
}
