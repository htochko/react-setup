// src/components/SearchBar.tsx
import { useEffect, useState, type ChangeEvent, type KeyboardEvent } from 'react';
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

function useCitySearch(query: string, skipNextQuery: boolean) {
  const [options, setOptions] = useState<GeocodingResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (skipNextQuery) {
      return;
    }

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) setIsLoading(true);
    });

    searchCities(trimmed)
      .then((results) => {
        if (!cancelled) {
          setOptions(results);
          setIsOpen(results.length > 0);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [query, skipNextQuery]);

  return { options, setOptions, isOpen, setIsOpen, isLoading };
}

export function SearchBar({
  onSelectLocation,
  onClearLocation,
  placeholder = 'Search city...',
  selectedCityName,
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [selectedLabel, setSelectedLabel] = useState('');
  const [skipNextSearch, setSkipNextSearch] = useState(false);
  const { options, setOptions, isOpen, setIsOpen, isLoading } = useCitySearch(
    query,
    skipNextSearch,
  );

  useEffect(() => {
    if (!selectedCityName) {
      return;
    }

    // Avoid triggering geocoding lookup when synced from an externally selected location
    setSkipNextSearch(true);
    setQuery(selectedCityName);
    setSelectedLabel(selectedCityName);
    setIsOpen(false);
    setOptions([]);
  }, [selectedCityName, setIsOpen, setOptions]);

  const applySelection = (item: GeocodingResult): void => {
    const label = formatLocationLabel(item);
    setSkipNextSearch(true);
    setQuery(label);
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
    setSkipNextSearch(false);
    setQuery(nextValue);

    const matched = options.find((item) => formatLocationLabel(item) === nextValue);
    if (matched) {
      applySelection(matched);
      return;
    }

    if (nextValue.trim().length < 2) {
      setOptions([]);
      setIsOpen(false);
    }

    if (selectedLabel && nextValue !== selectedLabel) {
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
