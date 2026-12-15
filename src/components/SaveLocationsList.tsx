// src/components/SavedLocationsList.tsx
import { useState } from 'react';
import type { SavedLocation } from '../types/savedLocation';
import { getSavedLocationKey } from '../state/savedLocationsReducer';

interface SavedLocationsListProps {
  items: SavedLocation[];
  onRefetch: (item: SavedLocation) => void;
  onRemove: (item: SavedLocation) => void;
}

export function SavedLocationsList({ items, onRefetch, onRemove }: SavedLocationsListProps) {
  const [shouldCrash, setShouldCrash] = useState(false);

  if (shouldCrash) {
    throw new Error('Simulated render crash inside SavedLocationsList.');
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <section aria-label="Saved locations">
      <h2>Saved Locations</h2>
      <button type="button" onClick={() => setShouldCrash(true)}>
        Test Error (Saved Locations)
      </button>
      <ul>
        {items.map((item) => (
          <li key={getSavedLocationKey(item.id, item.units)}>
            <span>
              {item.name} ({item.units}) — {item.status}
              {item.weather ? `: ${item.weather.tempC}°` : ''}
              {item.error ? ` (${item.error})` : ''}
            </span>
            <button
              type="button"
              disabled={item.status === 'loading'}
              onClick={() => onRefetch(item)}
            >
              {item.status === 'loading' ? 'Refreshing...' : 'Refetch'}
            </button>
            <button type="button" onClick={() => onRemove(item)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
