import { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import { CurrentConditions } from './components/CurrentConditions';
import { Forecast } from './components/Forecast';
import { HourlyChart } from './components/HourlyChart';
import { MonthlyAverages } from './components/MonthlyAverages';
import { SavedLocations } from './components/SavedLocations';
import { UnitToggle } from './components/UnitToggle';
import { StateMessage } from './components/StateMessage';
import { useWeather } from './hooks/useWeather';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { Location, Unit } from './types';
import styles from './App.module.css';

export default function App() {
  const [location, setLocation] = useState<Location | null>(null);
  const [unit, setUnit] = useLocalStorage<Unit>('weather:unit', 'fahrenheit');
  const [saved, setSaved] = useLocalStorage<Location[]>('weather:saved', []);
  const { weather, status, error } = useWeather(location, unit);

  const isSaved = location != null && saved.some((s) => s.id === location.id);

  function toggleSave() {
    if (!location) return;
    setSaved((prev) =>
      prev.some((s) => s.id === location.id)
        ? prev.filter((s) => s.id !== location.id)
        : [...prev, location],
    );
  }

  function removeSaved(id: number) {
    setSaved((prev) => prev.filter((s) => s.id !== id));
  }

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

        <div className={styles.toolbar}>
          <SavedLocations
            saved={saved}
            activeId={location?.id}
            onSelect={setLocation}
            onRemove={removeSaved}
          />
          <div className={styles.unitSlot}>
            <UnitToggle unit={unit} onChange={setUnit} />
          </div>
        </div>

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
            <CurrentConditions
              location={location}
              current={weather.current}
              unit={unit}
              saved={isSaved}
              onToggleSave={toggleSave}
            />
            <Forecast days={weather.daily} />
            <HourlyChart hourly={weather.hourly} unit={unit} />
            <MonthlyAverages location={location} unit={unit} />
          </>
        )}
      </main>
    </div>
  );
}
