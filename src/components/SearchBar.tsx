import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { searchCities } from '../api/openMeteo';
import { useDebounce } from '../hooks/useDebounce';
import type { Location } from '../types';
import styles from './SearchBar.module.css';

interface SearchBarProps {
  onSelect: (location: Location) => void;
}

type Status = 'idle' | 'loading' | 'error' | 'done';

function regionOf(loc: Location): string {
  return [loc.admin1, loc.country].filter(Boolean).join(', ');
}

function fullName(loc: Location): string {
  return [loc.name, loc.admin1, loc.country].filter(Boolean).join(', ');
}

export function SearchBar({ onSelect }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Location[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);

  const debouncedQuery = useDebounce(query, 300);
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  // Fetch matches when the debounced query changes. The AbortController makes
  // sure a slow, stale request can never overwrite the results of a newer one.
  useEffect(() => {
    const q = debouncedQuery.trim();
    if (q.length < 2) {
      setResults([]);
      setStatus('idle');
      return;
    }

    const controller = new AbortController();
    setStatus('loading');

    (async () => {
      try {
        const matches = await searchCities(q, 5, controller.signal);
        setResults(matches);
        setStatus('done');
        setOpen(true);
        setHighlight(matches.length > 0 ? 0 : -1);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setStatus('error');
        setResults([]);
        setOpen(true);
      }
    })();

    return () => controller.abort();
  }, [debouncedQuery]);

  // Close the dropdown on an outside click.
  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  function choose(location: Location) {
    onSelect(location);
    setQuery(fullName(location));
    setOpen(false);
    setResults([]);
    setHighlight(-1);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (results.length === 0) return;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setOpen(true);
        setHighlight((h) => (h + 1) % results.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setOpen(true);
        setHighlight((h) => (h - 1 + results.length) % results.length);
        break;
      case 'Enter':
        if (open && highlight >= 0 && results[highlight]) {
          e.preventDefault();
          choose(results[highlight]);
        }
        break;
      case 'Escape':
        setOpen(false);
        break;
    }
  }

  const hasQuery = debouncedQuery.trim().length >= 2;
  const showDropdown = open && hasQuery && status !== 'idle';

  return (
    <div className={styles.search} ref={containerRef}>
      <label htmlFor="city-search" className={styles.srOnly}>
        Search for a city
      </label>
      <div className={styles.inputWrap}>
        <span className={styles.icon} aria-hidden="true">
          🔍
        </span>
        <input
          id="city-search"
          type="text"
          className={styles.input}
          placeholder="Search for a city…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (results.length > 0) setOpen(true);
          }}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            highlight >= 0 ? `${listboxId}-opt-${highlight}` : undefined
          }
          autoComplete="off"
        />
      </div>

      {showDropdown && (
        <ul className={styles.dropdown} id={listboxId} role="listbox" aria-label="City results">
          {status === 'loading' && (
            <li className={styles.message}>Searching…</li>
          )}
          {status === 'error' && (
            <li className={styles.messageError}>
              Couldn’t reach the search service. Please try again.
            </li>
          )}
          {status === 'done' && results.length === 0 && (
            <li className={styles.message}>No matches for “{debouncedQuery.trim()}”.</li>
          )}
          {results.map((loc, i) => (
            <li
              key={loc.id}
              id={`${listboxId}-opt-${i}`}
              role="option"
              aria-selected={i === highlight}
              className={`${styles.option} ${i === highlight ? styles.optionActive : ''}`}
              onMouseEnter={() => setHighlight(i)}
              onMouseDown={(e) => {
                e.preventDefault(); // keep focus on the input; fire before blur
                choose(loc);
              }}
            >
              <span className={styles.optionName}>{loc.name}</span>
              <span className={styles.optionMeta}>{regionOf(loc)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
