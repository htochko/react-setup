// src/components/SearchBar.test.tsx
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SearchBar } from './SearchBar';
import { searchCities, type GeocodingResult } from '../services/geocoding';

vi.mock('../services/geocoding', () => ({
  searchCities: vi.fn(),
}));

const wroclawResult: GeocodingResult = {
  id: 3081368,
  name: 'Wrocław',
  admin1: 'Lower Silesia',
  country_code: 'PL',
  latitude: 51.1079,
  longitude: 17.0385,
};

const wroclawLabel = 'Wrocław, Lower Silesia, PL';

describe('SearchBar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders input with placeholder and external selectedCityName', () => {
    render(
      <SearchBar
        onSelectLocation={vi.fn()}
        placeholder="Find a city"
        selectedCityName="Głuszyca"
      />,
    );

    const input = screen.getByRole('combobox', { name: 'Search city' }) as HTMLInputElement;
    expect(input).toHaveAttribute('placeholder', 'Find a city');
    expect(input.value).toBe('Głuszyca');
  });

  it('searches when query has at least 2 non-space chars and clears options on short query', async () => {
    vi.mocked(searchCities).mockResolvedValueOnce([wroclawResult]);

    const { container } = render(<SearchBar onSelectLocation={vi.fn()} />);
    const input = screen.getByRole('combobox', { name: 'Search city' });

    fireEvent.change(input, { target: { value: 'W' } });
    expect(searchCities).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: 'Wro' } });

    await waitFor(() => {
      expect(searchCities).toHaveBeenCalledWith('Wro');
      const options = container.querySelectorAll('#city-options option');
      expect(options).toHaveLength(1);
      expect(options[0]).toHaveAttribute('value', wroclawLabel);
    });

    fireEvent.change(input, { target: { value: 'W' } });
    expect(container.querySelectorAll('#city-options option')).toHaveLength(0);
  });

  it('handles Escape key, refocus reopening, and selecting a matching option', async () => {
    vi.mocked(searchCities).mockResolvedValueOnce([wroclawResult]);
    const onSelectLocation = vi.fn();
    const onClearLocation = vi.fn();

    const { container } = render(
      <SearchBar onSelectLocation={onSelectLocation} onClearLocation={onClearLocation} />,
    );
    const input = screen.getByRole('combobox', { name: 'Search city' });

    fireEvent.change(input, { target: { value: 'Wroc' } });

    await waitFor(() => {
      expect(container.querySelectorAll('#city-options option')).toHaveLength(1);
    });

    fireEvent.keyDown(input, { key: 'Escape' });
    expect(container.querySelector('#city-options')).toBeNull();

    fireEvent.focus(input);
    expect(container.querySelectorAll('#city-options option')).toHaveLength(1);

    fireEvent.change(input, { target: { value: wroclawLabel } });

    expect(onSelectLocation).toHaveBeenCalledWith({
      id: '3081368',
      name: 'Wrocław',
      latitude: 51.1079,
      longitude: 17.0385,
    });
    expect(container.querySelector('#city-options')).toBeNull();

    fireEvent.change(input, { target: { value: 'Wrocław' } });
    expect(onClearLocation).toHaveBeenCalledTimes(1);
  });
});
