# Weather Dashboard

Search any city and get its current weather, a 7-day forecast, an hourly temperature chart, and average temperatures by month. Built with React and TypeScript on top of the free Open-Meteo API (no API key required).

Live demo: <!-- add Vercel URL here --> _(deploying)_

<!-- screenshot goes here once it's live: docs/screenshot.png -->

## Features

- City search with autocomplete. It's debounced so it isn't firing a request on every keystroke, and you can move through the results with the keyboard.
- Current conditions: temperature, feels-like, humidity, wind, and a matching icon.
- 7-day forecast with highs and lows.
- 24-hour temperature chart.
- Average temperature by month, with a high/low band, calculated from the last five years of historical data.
- Saved locations as chips so you can switch between cities quickly. Saved cities and your unit preference are stored in localStorage.
- Celsius/Fahrenheit and light/dark toggles.
- Loading, error, and empty states instead of blank screens while something is pending or when a request fails.
- Responsive layout for phones and desktops.

## Tech

- React 19 and TypeScript (strict mode)
- Vite
- Recharts for the charts, lazy-loaded so the initial bundle stays small
- CSS Modules for styling
- Open-Meteo for geocoding, forecast, and historical data

## How it works

The search box queries Open-Meteo's geocoding endpoint to turn a city name into latitude/longitude. Those coordinates fetch the current conditions, the 7-day forecast, and the hourly series. The monthly averages come from the historical archive endpoint: it returns five years of daily temperatures, which get averaged by month in the browser. The numeric WMO weather codes the API returns are mapped to labels and icons.

There's no backend. Requests go through a small typed wrapper in `src/api/openMeteo.ts`, and saved cities and preferences are kept in localStorage.

## Running locally

```bash
npm install
npm run dev
```

Use `npm run build` for a production build and `npm run preview` to serve it.

## Project structure

```
src/
  api/         Open-Meteo fetch functions and the weather-code map
  components/  SearchBar, CurrentConditions, Forecast, HourlyChart, MonthlyAverages, and the rest
  hooks/       useWeather, useClimate, useDebounce, useLocalStorage, useTheme
  types.ts     shared types
```
