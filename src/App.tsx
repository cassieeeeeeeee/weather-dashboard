import styles from './App.module.css';

export default function App() {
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
        {/* Search, current conditions, forecast, and chart land here next. */}
      </main>
    </div>
  );
}
