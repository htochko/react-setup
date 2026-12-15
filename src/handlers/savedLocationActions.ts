// src/handlers/savedLocationActions.ts
import { fetchCurrentWeather } from '../services/weather';
import type { SavedLocation } from '../types/savedLocation';
import type { Dispatch, SetStateAction } from 'react';
import { persistSavedLocations } from '../services/savedLocationsStorage';
// Remove a single saved location by id and units
export function removeSavedLocation(
  setSavedLocations: Dispatch<SetStateAction<SavedLocation[]>>,
  target: Pick<SavedLocation, 'id' | 'units'>,
): void {
  setSavedLocations((prev) => {
    const next = prev.filter((item) => !(item.id === target.id && item.units === target.units));

    try {
      persistSavedLocations(next);
    } catch {
      // Keep console clean if storage write fails
    }

    return next;
  });
}

// Refetch weather for one saved location using its own coordinates and units
function matchesSavedItem(
  entry: SavedLocation,
  id: SavedLocation['id'],
  units: SavedLocation['units'],
): boolean {
  return entry.id === id && entry.units === units;
}

export async function refetchSavedLocation(
  setSavedLocations: Dispatch<SetStateAction<SavedLocation[]>>,
  item: SavedLocation,
  signal?: AbortSignal,
): Promise<void> {
  // Equivalent of REFETCH_START
  setSavedLocations((prev) =>
    prev.map((entry) =>
      matchesSavedItem(entry, item.id, item.units)
        ? { ...entry, status: 'loading', error: undefined }
        : entry,
    ),
  );

  try {
    const rawWeather = await fetchCurrentWeather(item.latitude, item.longitude, item.units, signal);

    if (signal?.aborted) {
      return;
    }

    // Equivalent of REFETCH_SUCCESS
    setSavedLocations((prev) =>
      prev.map((entry) =>
        matchesSavedItem(entry, item.id, item.units)
          ? {
              ...entry,
              status: 'success',
              error: undefined,
              weather: {
                tempC: rawWeather.tempC,
                code: rawWeather.code,
                fetchedAt: rawWeather.fetchedAt,
              },
            }
          : entry,
      ),
    );
  } catch (error: unknown) {
    if (signal?.aborted) {
      return;
    }

    const message =
      error instanceof Error && error.message
        ? error.message
        : 'Unable to refresh location weather.';

    // Equivalent of REFETCH_ERROR
    setSavedLocations((prev) =>
      prev.map((entry) =>
        matchesSavedItem(entry, item.id, item.units)
          ? {
              ...entry,
              status: 'error',
              error: message,
            }
          : entry,
      ),
    );
  }
}
