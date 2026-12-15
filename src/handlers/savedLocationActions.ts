// src/handlers/savedLocationActions.ts
import type { Dispatch } from 'react';
import { fetchCurrentWeather } from '../services/weather';
import type { SavedLocation, SavedLocationsAction } from '../types/savedLocation';

// Remove a single saved location by id and units
export function removeSavedLocation(
  dispatchSaved: Dispatch<SavedLocationsAction>,
  item: Pick<SavedLocation, 'id' | 'units'>,
): void {
  dispatchSaved({ type: 'REMOVE', id: item.id, units: item.units });
}

// Refetch weather for one saved location using its own coordinates and units
export async function refetchSavedLocation(
  dispatchSaved: Dispatch<SavedLocationsAction>,
  item: SavedLocation,
  signal?: AbortSignal,
): Promise<void> {
  dispatchSaved({ type: 'REFETCH_START', id: item.id, units: item.units });

  try {
    const rawWeather = await fetchCurrentWeather(item.latitude, item.longitude, item.units, signal);

    if (signal?.aborted) {
      return;
    }

    dispatchSaved({
      type: 'REFETCH_SUCCESS',
      id: item.id,
      units: item.units,
      weather: {
        tempC: rawWeather.tempC,
        code: rawWeather.code,
        fetchedAt: Date.now(),
      },
    });
  } catch (error: unknown) {
    if (signal?.aborted) {
      return;
    }

    const message =
      error instanceof Error && error.message
        ? error.message
        : 'Unable to refresh location weather.';

    dispatchSaved({
      type: 'REFETCH_ERROR',
      id: item.id,
      units: item.units,
      error: message,
    });
  }
}
