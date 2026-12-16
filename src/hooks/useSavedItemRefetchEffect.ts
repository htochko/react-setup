// src/hooks/useSavedItemRefetchEffect.ts
import { useEffect, type Dispatch, type SetStateAction } from 'react';
import { fetchCurrentWeather } from '../services/weather';
import type { SavedLocation } from '../types/savedLocation';

export function useSavedItemRefetchEffect(
  target: SavedLocation | null,
  setSavedLocations: Dispatch<SetStateAction<SavedLocation[]>>,
  onDone: () => void,
): void {
  useEffect(() => {
    if (!target) {
      return;
    }

    let active = true;
    const controller = new AbortController();

    setSavedLocations((prev) =>
      prev.map((item) =>
        item.id === target.id && item.units === target.units
          ? { ...item, status: 'loading', error: undefined }
          : item,
      ),
    );

    fetchCurrentWeather(target.latitude, target.longitude, target.units, controller.signal)
      .then((data) => {
        if (!active || controller.signal.aborted) {
          return;
        }
        setSavedLocations((prev) =>
          prev.map((item) =>
            item.id === target.id && item.units === target.units
              ? {
                  ...item,
                  status: 'success',
                  weather: {
                    tempC: data.tempC,
                    code: data.code,
                    fetchedAt: data.fetchedAt,
                  },
                  error: undefined,
                }
              : item,
          ),
        );
      })
      .catch((error: unknown) => {
        if (!active || controller.signal.aborted) {
          return;
        }
        const message =
          error instanceof Error && error.message
            ? error.message
            : 'Unable to refresh location weather.';
        setSavedLocations((prev) =>
          prev.map((item) =>
            item.id === target.id && item.units === target.units
              ? {
                  ...item,
                  status: 'error',
                  error: message,
                }
              : item,
          ),
        );
      })
      .finally(() => {
        if (active) {
          onDone();
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [target, setSavedLocations, onDone]);
}
