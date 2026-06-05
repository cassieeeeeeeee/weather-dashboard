import type { Location } from '../types';
import styles from './SavedLocations.module.css';

interface SavedLocationsProps {
  saved: Location[];
  activeId?: number;
  onSelect: (location: Location) => void;
  onRemove: (id: number) => void;
}

export function SavedLocations({ saved, activeId, onSelect, onRemove }: SavedLocationsProps) {
  if (saved.length === 0) return null;

  return (
    <ul className={styles.chips} aria-label="Saved locations">
      {saved.map((loc) => (
        <li key={loc.id} className={`${styles.chip} ${loc.id === activeId ? styles.active : ''}`}>
          <button
            type="button"
            className={styles.select}
            onClick={() => onSelect(loc)}
            aria-current={loc.id === activeId ? 'true' : undefined}
          >
            {loc.name}
          </button>
          <button
            type="button"
            className={styles.remove}
            onClick={() => onRemove(loc.id)}
            aria-label={`Remove ${loc.name} from saved locations`}
          >
            ×
          </button>
        </li>
      ))}
    </ul>
  );
}
