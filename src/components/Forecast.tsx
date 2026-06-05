import { describeWeather } from '../api/weatherCodes';
import { tempLabel } from '../format';
import type { DailyForecast } from '../types';
import styles from './Forecast.module.css';

interface ForecastProps {
  days: DailyForecast[];
}

function weekday(date: string, index: number): string {
  if (index === 0) return 'Today';
  // Parse at local midnight so the weekday label doesn't shift across time zones.
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
}

export function Forecast({ days }: ForecastProps) {
  return (
    <section className={styles.card} aria-label="7-day forecast">
      <h2 className={styles.heading}>7-Day Forecast</h2>
      <ol className={styles.row}>
        {days.map((day, i) => {
          const { icon, label } = describeWeather(day.weatherCode);
          return (
            <li key={day.date} className={styles.day}>
              <span className={styles.name}>{weekday(day.date, i)}</span>
              <span className={styles.icon} role="img" aria-label={label}>
                {icon}
              </span>
              <span className={styles.temps}>
                <span className={styles.high}>{tempLabel(day.tempMax)}</span>
                <span className={styles.low}>{tempLabel(day.tempMin)}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
