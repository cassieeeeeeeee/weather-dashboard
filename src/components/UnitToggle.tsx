import type { Unit } from '../types';
import styles from './UnitToggle.module.css';

interface UnitToggleProps {
  unit: Unit;
  onChange: (unit: Unit) => void;
}

export function UnitToggle({ unit, onChange }: UnitToggleProps) {
  return (
    <div className={styles.toggle} role="group" aria-label="Temperature unit">
      <button
        type="button"
        className={`${styles.option} ${unit === 'celsius' ? styles.on : ''}`}
        aria-pressed={unit === 'celsius'}
        onClick={() => onChange('celsius')}
      >
        °C
      </button>
      <button
        type="button"
        className={`${styles.option} ${unit === 'fahrenheit' ? styles.on : ''}`}
        aria-pressed={unit === 'fahrenheit'}
        onClick={() => onChange('fahrenheit')}
      >
        °F
      </button>
    </div>
  );
}
