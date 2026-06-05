import { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import { CurrentConditions } from './components/CurrentConditions';
import { Forecast } from './components/Forecast';
import { HourlyChart } from './components/HourlyChart';
import { MonthlyAverages } from './components/MonthlyAverages';
import { StateMessage } from './components/StateMessage';
import { useWeather } from './hooks/useWeather';
import type { Location, Unit } from './types';
import styles from './App.module.css';

export default function App() {
  const [location, setLocation] = useState<Location | null>(null);
  const [unit] = useState<Unit>('fahrenheit');
  const { weather, status, error } = useWeather(location, unit);

  function retry() {
    if (location) setLocation({ ...location }); // new identity -> re-fetch
  }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.title}>
          <span aria-hidden="true">⛅</span> Weather Dashboard
        </h1>
        <p className={styles.tagline}>
          Search any city for current conditions, a 7-day forecast, and a 24-hour trend.
        </p>
      </header>

      <main className={styles.main}>
        <SearchBar onSelect={setLocation} />

        {!location && (
          <StateMessage
            icon="🔎"
            title="Search for a city"
            detail="Find current conditions, a 7-day forecast, a 24-hour temperature trend, and yearly climate averages for any city in the world."
          />
        )}

        {location && status === 'loading' && (
          <StateMessage spinner title={`Loading weather for ${location.name}…`} />
        )}

        {location && status === 'error' && (
          <StateMessage
            tone="error"
            icon="⚠️"
            title="Couldn’t load the forecast"
            detail={error ?? 'Please check your connection and try again.'}
            actionLabel="Try again"
            onAction={retry}
          />
        )}

        {location && status === 'success' && weather && (
          <>
            <CurrentConditions location={location} current={weather.current} unit={unit} />
            <Forecast days={weather.daily} />
            <HourlyChart hourly={weather.hourly} unit={unit} />
            <MonthlyAverages location={location} unit={unit} />
          </>
        )}
      </main>
    </div>
  );
}
