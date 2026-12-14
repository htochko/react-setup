// src/components/SearchBar.tsx
import { useEffect, useState } from 'react';
import { searchCities, type GeocodingResult } from '../services/geocoding';

interface SearchBarProps {
  onSelectLocation: (location: SelectedLocation) => void;
  placeholder?: string;
}

function formatLocationLabel(item: GeocodingResult): string {
  return [item.name, item.admin1, item.country_code].filter(Boolean).join(', ');
}

function useCitySearch(query: string) {
  const [options, setOptions] = useState<GeocodingResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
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
  }, [query]);

  return { options, setOptions, isOpen, setIsOpen, isLoading };
}

export function SearchBar({ onSelectLocation, placeholder = 'Search city...' }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const { options, setOptions, isOpen, setIsOpen, isLoading } = useCitySearch(query);

  const handleSelect = (item: GeocodingResult) => {
    setQuery(formatLocationLabel(item));
    setIsOpen(false);
    setOptions([]);
    onSelectLocation({
      id: String(item.id),
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = e.target.value;
    setQuery(nextValue);

    if (nextValue.trim().length < 2) {
      setOptions([]);
      setIsOpen(false);
      return;
    }

    const matched = options.find((item) => formatLocationLabel(item) === nextValue);
    if (matched) handleSelect(matched);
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
        onKeyDown={(e) => {
          if (e.key === 'Escape') setIsOpen(false);
        }}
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
