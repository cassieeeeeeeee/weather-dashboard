// WMO weather interpretation codes -> human label, emoji icon, and a coarse
// "group" we reuse later for theming the background to the conditions.
// Reference: https://open-meteo.com/en/docs  (WMO Weather interpretation codes)

export type WeatherGroup =
  | 'clear'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'thunder';

export interface WeatherDescription {
  label: string;
  icon: string; // emoji — dependency-free and renders everywhere
  group: WeatherGroup;
}

const WEATHER_CODES: Record<number, WeatherDescription> = {
  0: { label: 'Clear sky', icon: '☀️', group: 'clear' },
  1: { label: 'Mainly clear', icon: '🌤️', group: 'clear' },
  2: { label: 'Partly cloudy', icon: '⛅', group: 'cloudy' },
  3: { label: 'Overcast', icon: '☁️', group: 'cloudy' },
  45: { label: 'Fog', icon: '🌫️', group: 'fog' },
  48: { label: 'Rime fog', icon: '🌫️', group: 'fog' },
  51: { label: 'Light drizzle', icon: '🌦️', group: 'drizzle' },
  53: { label: 'Moderate drizzle', icon: '🌦️', group: 'drizzle' },
  55: { label: 'Dense drizzle', icon: '🌧️', group: 'drizzle' },
  56: { label: 'Light freezing drizzle', icon: '🌧️', group: 'drizzle' },
  57: { label: 'Dense freezing drizzle', icon: '🌧️', group: 'drizzle' },
  61: { label: 'Slight rain', icon: '🌧️', group: 'rain' },
  63: { label: 'Moderate rain', icon: '🌧️', group: 'rain' },
  65: { label: 'Heavy rain', icon: '🌧️', group: 'rain' },
  66: { label: 'Light freezing rain', icon: '🌧️', group: 'rain' },
  67: { label: 'Heavy freezing rain', icon: '🌧️', group: 'rain' },
  71: { label: 'Slight snow', icon: '🌨️', group: 'snow' },
  73: { label: 'Moderate snow', icon: '🌨️', group: 'snow' },
  75: { label: 'Heavy snow', icon: '❄️', group: 'snow' },
  77: { label: 'Snow grains', icon: '❄️', group: 'snow' },
  80: { label: 'Slight rain showers', icon: '🌦️', group: 'rain' },
  81: { label: 'Moderate rain showers', icon: '🌧️', group: 'rain' },
  82: { label: 'Violent rain showers', icon: '⛈️', group: 'rain' },
  85: { label: 'Slight snow showers', icon: '🌨️', group: 'snow' },
  86: { label: 'Heavy snow showers', icon: '🌨️', group: 'snow' },
  95: { label: 'Thunderstorm', icon: '⛈️', group: 'thunder' },
  96: { label: 'Thunderstorm with hail', icon: '⛈️', group: 'thunder' },
  99: { label: 'Thunderstorm with heavy hail', icon: '⛈️', group: 'thunder' },
};

const UNKNOWN: WeatherDescription = { label: 'Unknown', icon: '❓', group: 'cloudy' };

/** Map a WMO weather code to a label, icon, and group (never throws). */
export function describeWeather(code: number): WeatherDescription {
  return WEATHER_CODES[code] ?? UNKNOWN;
}
