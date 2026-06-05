import type {
  CurrentWeather,
  DailyForecast,
  HourlyPoint,
  Location,
  MonthlyAverage,
  Unit,
  Weather,
} from '../types';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/archive';

// --- Raw response shapes (what Open-Meteo actually returns) -----------------
// These interfaces stay private to this module. The exported functions map them
// onto the clean domain types, so the wire format never leaks into the app.

interface GeocodingResponse {
  results?: Array<{
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    country_code?: string;
    admin1?: string;
  }>;
}

interface ForecastResponse {
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    weather_code: number;
    wind_speed_10m: number;
    relative_humidity_2m: number;
    is_day: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    precipitation_probability: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
}

interface ArchiveResponse {
  daily: {
    time: string[];
    // The archive can return null for days it has no reanalysis data for.
    temperature_2m_mean: (number | null)[];
    temperature_2m_max: (number | null)[];
    temperature_2m_min: (number | null)[];
  };
}

const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/** Fetch + parse JSON, turning a non-2xx response into a thrown Error. */
async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`Open-Meteo request failed (${res.status} ${res.statusText})`);
  }
  return res.json() as Promise<T>;
}

/**
 * Turn a city name into up to `count` matching locations.
 * Returns [] for queries shorter than 2 characters or with no matches.
 */
export async function searchCities(
  name: string,
  count = 5,
  signal?: AbortSignal,
): Promise<Location[]> {
  const query = name.trim();
  if (query.length < 2) return [];

  const params = new URLSearchParams({
    name: query,
    count: String(count),
    language: 'en',
    format: 'json',
  });

  const data = await getJson<GeocodingResponse>(`${GEOCODING_URL}?${params}`, signal);
  if (!data.results) return [];

  return data.results.map((r) => ({
    id: r.id,
    name: r.name,
    country: r.country ?? r.country_code ?? '',
    admin1: r.admin1,
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

/**
 * Fetch current conditions, a 7-day forecast, and the next 24 hours of
 * temperature / precipitation for a location, in the requested unit.
 */
export async function fetchWeather(
  location: Pick<Location, 'latitude' | 'longitude'>,
  unit: Unit,
  signal?: AbortSignal,
): Promise<Weather> {
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current:
      'temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m,is_day',
    hourly: 'temperature_2m,precipitation_probability',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    temperature_unit: unit,
    wind_speed_unit: unit === 'fahrenheit' ? 'mph' : 'kmh',
    timezone: 'auto',
    forecast_days: '7',
  });

  const data = await getJson<ForecastResponse>(`${FORECAST_URL}?${params}`, signal);

  const current: CurrentWeather = {
    temperature: data.current.temperature_2m,
    apparentTemperature: data.current.apparent_temperature,
    weatherCode: data.current.weather_code,
    windSpeed: data.current.wind_speed_10m,
    humidity: data.current.relative_humidity_2m,
    isDay: data.current.is_day === 1,
  };

  const daily: DailyForecast[] = data.daily.time.map((date, i) => ({
    date,
    weatherCode: data.daily.weather_code[i],
    tempMax: data.daily.temperature_2m_max[i],
    tempMin: data.daily.temperature_2m_min[i],
  }));

  const hourly: HourlyPoint[] = data.hourly.time.map((time, i) => ({
    time,
    temperature: data.hourly.temperature_2m[i],
    precipProbability: data.hourly.precipitation_probability[i],
  }));

  return { current, daily, hourly: nextDayHours(hourly, data.current.time) };
}

/** Slice the hourly series to the 24 hours starting at the current hour. */
function nextDayHours(hourly: HourlyPoint[], currentTime: string): HourlyPoint[] {
  const currentHour = currentTime.slice(0, 13); // "YYYY-MM-DDTHH"
  const startIndex = hourly.findIndex((h) => h.time.slice(0, 13) >= currentHour);
  const start = startIndex === -1 ? 0 : startIndex;
  return hourly.slice(start, start + 24);
}

/**
 * Fetch the last 5 complete calendar years of daily temperatures from the
 * historical archive and aggregate them into a 12-month climatology (average
 * mean / high / low per calendar month) — i.e. "what's a typical month like".
 */
export async function fetchClimate(
  location: Pick<Location, 'latitude' | 'longitude'>,
  unit: Unit,
  signal?: AbortSignal,
): Promise<MonthlyAverage[]> {
  const lastYear = new Date().getFullYear() - 1; // archive lags real time slightly
  const startYear = lastYear - 4; // 5 complete years

  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    start_date: `${startYear}-01-01`,
    end_date: `${lastYear}-12-31`,
    daily: 'temperature_2m_mean,temperature_2m_max,temperature_2m_min',
    temperature_unit: unit,
    timezone: 'auto',
  });

  const data = await getJson<ArchiveResponse>(`${ARCHIVE_URL}?${params}`, signal);
  return aggregateByMonth(data);
}

/** Average daily mean / max / min temperatures into one value per month. */
function aggregateByMonth(data: ArchiveResponse): MonthlyAverage[] {
  const buckets = MONTH_LABELS.map(() => ({ mean: 0, max: 0, min: 0, count: 0 }));

  data.daily.time.forEach((date, i) => {
    const mean = data.daily.temperature_2m_mean[i];
    const max = data.daily.temperature_2m_max[i];
    const min = data.daily.temperature_2m_min[i];
    if (mean == null || max == null || min == null) return; // skip missing days

    const monthIndex = Number(date.slice(5, 7)) - 1; // "YYYY-MM-DD" -> 0-11
    const bucket = buckets[monthIndex];
    bucket.mean += mean;
    bucket.max += max;
    bucket.min += min;
    bucket.count += 1;
  });

  return buckets.map((b, i) => ({
    month: i + 1,
    label: MONTH_LABELS[i],
    tempMean: b.count ? b.mean / b.count : 0,
    tempMax: b.count ? b.max / b.count : 0,
    tempMin: b.count ? b.min / b.count : 0,
  }));
}
