// Domain types for the app. The raw Open-Meteo wire shapes live privately in
// api/openMeteo.ts; everything outside the API layer speaks these clean types,
// so the rest of the app can never depend on the exact shape of the response.

/** A geocoded place returned by the Open-Meteo geocoding API. */
export interface Location {
  id: number;
  name: string;
  country: string;
  admin1?: string; // state / region, when available
  latitude: number;
  longitude: number;
}

export type Unit = 'celsius' | 'fahrenheit';

/** Current conditions for a location. */
export interface CurrentWeather {
  temperature: number;
  apparentTemperature: number; // "feels like"
  weatherCode: number;
  windSpeed: number;
  humidity: number;
  isDay: boolean;
}

/** One day in the 7-day forecast. */
export interface DailyForecast {
  date: string; // ISO date, e.g. "2026-06-05"
  weatherCode: number;
  tempMax: number;
  tempMin: number;
}

/** One hour in the 24-hour temperature / precipitation series. */
export interface HourlyPoint {
  time: string; // ISO local time, e.g. "2026-06-05T14:00"
  temperature: number;
  precipProbability: number;
}

/** Everything the dashboard needs for one location, in app-friendly shape. */
export interface Weather {
  current: CurrentWeather;
  daily: DailyForecast[];
  hourly: HourlyPoint[];
}

/** Average temperature for one calendar month, computed from recent years. */
export interface MonthlyAverage {
  month: number; // 1-12
  label: string; // "Jan"
  tempMean: number;
  tempMax: number; // average daily high that month
  tempMin: number; // average daily low that month
}
