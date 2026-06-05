import { describeWeather } from '../api/weatherCodes';
import { formatLocationName, tempLabel, unitSuffix, windUnit } from '../format';
import type { CurrentWeather, Location, Unit } from '../types';
import styles from './CurrentConditions.module.css';

interface CurrentConditionsProps {
  location: Location;
  current: CurrentWeather;
  unit: Unit;
  saved: boolean;
  onToggleSave: () => void;
}

export function CurrentConditions({
  location,
  current,
  unit,
  saved,
  onToggleSave,
}: CurrentConditionsProps) {
  const { icon, label } = describeWeather(current.weatherCode);

  return (
    <section className={styles.card} aria-label={`Current conditions in ${location.name}`}>
      <div className={styles.head}>
        <div>
          <div className={styles.placeRow}>
            <h2 className={styles.place}>{formatLocationName(location)}</h2>
            <button
              type="button"
              className={styles.save}
              aria-pressed={saved}
              aria-label={saved ? 'Remove from saved locations' : 'Save this location'}
              onClick={onToggleSave}
            >
              {saved ? '★' : '☆'}
            </button>
          </div>
          <p className={styles.condition}>{label}</p>
        </div>
        <span className={styles.icon} role="img" aria-label={label}>
          {icon}
        </span>
      </div>

      <p className={styles.temp}>
        {tempLabel(current.temperature)}
        <span className={styles.unit}>{unitSuffix(unit)}</span>
      </p>

      <dl className={styles.stats}>
        <div className={styles.stat}>
          <dt>Feels like</dt>
          <dd>
            {tempLabel(current.apparentTemperature)}
            {unitSuffix(unit)}
          </dd>
        </div>
        <div className={styles.stat}>
          <dt>Humidity</dt>
          <dd>{current.humidity}%</dd>
        </div>
        <div className={styles.stat}>
          <dt>Wind</dt>
          <dd>
            {Math.round(current.windSpeed)} {windUnit(unit)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
