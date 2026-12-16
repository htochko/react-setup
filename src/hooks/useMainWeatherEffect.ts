// src/hooks/useMainWeatherEffect.ts
import { useEffect, type Dispatch } from 'react';
import { fetchCurrentWeather } from '../services/weather';
import type { SelectedLocation, WeatherData } from '../types/location';
import type { DashboardAction } from '../types/workflow';
import type { Unit } from '../types/UOM';

export interface MainFetchRequest {
  city: SelectedLocation;
  units: Unit;
  nonce: number;
}

export function useMainWeatherEffect(
  request: MainFetchRequest | null,
  dispatch: Dispatch<DashboardAction>,
  onSuccess?: (req: MainFetchRequest, data: WeatherData) => void,
): void {
  useEffect(() => {
    if (!request) {
      return;
    }

    let active = true;
    const controller = new AbortController();

    dispatch({ type: 'FETCH_START' });

    fetchCurrentWeather(
      request.city.latitude,
      request.city.longitude,
      request.units,
      controller.signal,
    )
      .then((data) => {
        if (!active || controller.signal.aborted) {
          return;
        }
        dispatch({ type: 'FETCH_SUCCESS', weather: data });
        onSuccess?.(request, data);
      })
      .catch((error: unknown) => {
        if (!active || controller.signal.aborted) {
          return;
        }
        const message =
          error instanceof Error && error.message
            ? error.message
            : 'Unable to load weather right now. Please try again.';
        dispatch({ type: 'FETCH_ERROR', error: message });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [request, dispatch, onSuccess]);
}
