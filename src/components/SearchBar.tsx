// src/components/SearchBar.tsx
import { useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { searchCities, type GeocodingResult } from '../services/geocoding';
import type { SelectedLocation } from '../types/location';

interface SearchBarProps {
  onSelectLocation: (location: SelectedLocation) => void;
  onClearLocation?: () => void;
  placeholder?: string;
  selectedCityName?: string;
}

function formatLocationLabel(item: GeocodingResult): string {
  return [item.name, item.admin1, item.country_code].filter(Boolean).join(', ');
}

export function SearchBar({
  onSelectLocation,
  onClearLocation,
  placeholder = 'Search city...',
  selectedCityName,
}: SearchBarProps) {
  const [draftQuery, setDraftQuery] = useState<string | null>(null);
  const [selectedLabel, setSelectedLabel] = useState('');
  const [skipNextSearch, setSkipNextSearch] = useState(false);
  const [options, setOptions] = useState<GeocodingResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Use external selection unless the user has typed a custom value
  const query = draftQuery ?? selectedCityName ?? '';
  const effectiveLabel = selectedLabel || selectedCityName || '';

  const runSearch = (trimmed: string): void => {
    setIsLoading(true);
    searchCities(trimmed)
      .then((results) => {
        setOptions(results);
        setIsOpen(results.length > 0);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const applySelection = (item: GeocodingResult): void => {
    const label = formatLocationLabel(item);
    setSkipNextSearch(true);
    setDraftQuery(label);
    setSelectedLabel(label);
    setIsOpen(false);
    setOptions([]);
    onSelectLocation({
      id: String(item.id),
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
    });
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const nextValue = event.target.value;
    setDraftQuery(nextValue);
    setSkipNextSearch(false);

    const matched = options.find((item) => formatLocationLabel(item) === nextValue);
    if (matched) {
      applySelection(matched);
      return;
    }

    const trimmed = nextValue.trim();
    if (trimmed.length < 2) {
      setOptions([]);
      setIsOpen(false);
    } else if (!skipNextSearch) {
      runSearch(trimmed);
    }

    if (effectiveLabel && nextValue !== effectiveLabel) {
      setSelectedLabel('');
      onClearLocation?.();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <>
      <input
        type="search"
        list="city-options"
        value={query}
        placeholder={placeholder}
        aria-label="Search city"
        onChange={handleInputChange}
        onFocus={() => {
          if (options.length > 0) setIsOpen(true);
        }}
        onKeyDown={handleKeyDown}
      />
      {isLoading && <div aria-live="polite">Searching cities...</div>}
      {isOpen && options.length > 0 && (
        <datalist id="city-options">
          {options.map((item) => {
            const label = formatLocationLabel(item);
            return (
              <option key={item.id} value={label}>
                {label}
              </option>
            );
          })}
        </datalist>
      )}
    </>
  );
}
