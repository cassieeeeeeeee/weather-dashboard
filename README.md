# ⛅ Weather Dashboard

A responsive weather dashboard that geocodes any city and shows current conditions, a 7-day
forecast, a 24-hour temperature chart, and yearly climate averages — built with **React**,
**TypeScript**, and the keyless **Open-Meteo API**.

**🔗 Live demo:** <!-- TODO: paste Vercel URL here once deployed --> _deploying to Vercel…_

<!-- TODO: capture a screenshot of the live site and save it to docs/screenshot.png, then uncomment: -->
<!-- ![Weather Dashboard](docs/screenshot.png) -->

## Features

- 🔍 **Debounced city search** with an accessible autocomplete dropdown — keyboard-navigable, with in-flight request cancellation
- 🌡️ **Current conditions** — temperature, feels-like, humidity, wind, and a condition icon
- 📅 **7-day forecast** with daily highs and lows
- 📈 **24-hour temperature chart** (Recharts)
- 🗓️ **Yearly climate averages** — average temperature by month with an avg high/low band, aggregated from 5 years of historical data
- ⭐ **Saved locations** as quick-switch chips, persisted to `localStorage`
- 🌗 **Light / dark theme** and **°C / °F toggle**, both persisted
- ⏳ **Real loading, error, and empty states** — never a blank or broken screen
- 📱 **Fully responsive**, from phone to desktop

## Tech stack

- **React 19** + **TypeScript** (strict mode)
- **Vite** for dev/build
- **Recharts** for the charts (lazy-loaded to keep the initial bundle small)
- **CSS Modules** with a custom design-token system (incl. dark mode)
- **Open-Meteo API** — geocoding + forecast + historical archive, no API key required
- Deployed on **Vercel**

## How it works

1. **Geocoding** — the search box queries Open-Meteo's geocoding endpoint (debounced) to turn a city name into coordinates.
2. **Forecast** — those coordinates fetch current conditions, a 7-day forecast, and an hourly series from the forecast endpoint.
3. **Climate** — the historical archive endpoint returns 5 years of daily temperatures, which are aggregated client-side into 12 monthly averages.
4. WMO weather codes are mapped to human labels and icons. There's no backend — saved cities and preferences live in `localStorage`.

Every API response is mapped through a typed boundary (`src/api/openMeteo.ts`), so the rest of
the app works with clean domain types and can never depend on the raw wire format.

## Running locally

```bash
npm install
npm run dev
```

Then open the printed localhost URL. Create a production build with `npm run build` and preview it with `npm run preview`.

## Project structure

```
src/
  api/         # typed Open-Meteo fetch wrappers + WMO weather-code map
  components/  # SearchBar, CurrentConditions, Forecast, HourlyChart,
               # MonthlyAverages, SavedLocations, UnitToggle, ThemeToggle, StateMessage
  hooks/       # useWeather, useClimate, useDebounce, useLocalStorage, useTheme
  format.ts    # shared formatting helpers
  types.ts     # domain types
```

---

Built by Caitlyn Sherman.
