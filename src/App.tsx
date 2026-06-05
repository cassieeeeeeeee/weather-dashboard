import { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import type { Location } from './types';
import styles from './App.module.css';

export default function App() {
  const [location, setLocation] = useState<Location | null>(null);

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

        {location ? (
          <p className={styles.placeholder}>
            Selected: <strong>{location.name}</strong>
            {location.admin1 ? `, ${location.admin1}` : ''}, {location.country} (
            {location.latitude.toFixed(2)}, {location.longitude.toFixed(2)})
          </p>
        ) : (
          <p className={styles.placeholder}>Search for a city to see its weather.</p>
        )}
      </main>
    </div>
  );
}
