// src/App.test.tsx
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { SAVED_LOCATIONS_STORAGE_KEY } from './services/savedLocationsStorage';

function createFetchMock(options?: { weatherOk?: boolean; temp?: number }) {
  const weatherOk = options?.weatherOk ?? true;
  const temp = options?.temp ?? 5;

  return vi.fn().mockImplementation(async (input: URL | RequestInfo) => {
    const urlString = String(input instanceof URL ? input.toString() : input);

    if (urlString.includes('geocoding-api.open-meteo.com')) {
      return {
        ok: true,
        json: async () => ({
          results: [
            {
              id: 101,
              name: 'Głuszyca',
              admin1: 'Lower Silesia',
              country_code: 'PL',
              latitude: 50.68,
              longitude: 16.37,
              feature_code: 'PPL',
              population: 6000,
            },
          ],
        }),
      };
    }

    if (!weatherOk) {
      return {
        ok: false,
        status: 503,
        json: async () => ({}),
      };
    }

    return {
      ok: true,
      json: async () => ({
        current: { temperature_2m: temp, weather_code: 1 },
      }),
    };
  });
}

describe('App integration flow', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('searches a city, loads weather, and saves location to storage', async () => {
    vi.stubGlobal('fetch', createFetchMock({ weatherOk: true, temp: 5 }));

    const { container } = render(<App />);

    const input = screen.getByRole('combobox', { name: 'Search city' });
    fireEvent.change(input, { target: { value: 'Głuszyca' } });

    const optionLabel = 'Głuszyca, Lower Silesia, PL';
    await waitFor(() => {
      expect(
        container.querySelector(`#city-options option[value="${optionLabel}"]`),
      ).not.toBeNull();
    });

    fireEvent.change(input, { target: { value: optionLabel } });

    const searchButton = screen.getByRole('button', { name: /search/i });
    fireEvent.click(searchButton);

    await waitFor(() => {
      expect(screen.getByText(/Temperature: 5/)).toBeInTheDocument();
    });

    const saveButton = screen.getByRole('button', { name: /add to saved locations/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      const raw = localStorage.getItem(SAVED_LOCATIONS_STORAGE_KEY);
      expect(raw).not.toBeNull();
      expect(raw).toContain('Głuszyca');
    });
  });

  it('shows an error alert when weather request fails', async () => {
    vi.stubGlobal('fetch', createFetchMock({ weatherOk: false }));

    const { container } = render(<App />);

    const input = screen.getByRole('combobox', { name: 'Search city' });
    fireEvent.change(input, { target: { value: 'Głuszyca' } });

    const optionLabel = 'Głuszyca, Lower Silesia, PL';
    await waitFor(() => {
      expect(
        container.querySelector(`#city-options option[value="${optionLabel}"]`),
      ).not.toBeNull();
    });

    fireEvent.change(input, { target: { value: optionLabel } });

    const searchButton = screen.getByRole('button', { name: /search/i });
    fireEvent.click(searchButton);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });
});
