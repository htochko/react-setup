// src/App.tsx
import { useEffect, useReducer, useRef } from 'react';
import { SearchBar } from './components/SearchBar';
import { UnitsSelect } from './components/UnitsSelect';
import { UOM_METRIC, type Unit } from './types/UOM';
import { WeatherCard } from './components/WeatherCard';
import { fetchCurrentWeather } from './services/weather';
import type { SelectedLocation, WeatherData } from './types/location';
import type { DashboardAction, DashboardState } from './types/workflow';

const initialState: DashboardState = {
  city: null,
  units: UOM_METRIC,
  status: 'idle',
  weather: null,
  error: null,
};

function dashboardReducer(state: DashboardState, action: DashboardAction): DashboardState {
  // Keep city, units, loading status, weather payload, and error state aligned
  switch (action.type) {
    case 'SELECT_CITY':
      return {
        ...state,
        city: action.city,
        weather: null,
        status: 'idle',
        error: null,
      };
    case 'CLEAR_CITY':
      return {
        ...state,
        city: null,
        weather: null,
        status: 'idle',
        error: null,
      };
    case 'CHANGE_UNITS':
      return { ...state, units: action.units };
    case 'FETCH_START':
      return { ...state, status: 'loading', error: null };
    case 'FETCH_SUCCESS':
      return {
        ...state,
        status: 'ready',
        weather: action.weather,
        error: null,
      };
    case 'FETCH_ERROR':
      return {
        ...state,
        status: 'error',
        weather: null,
        error: action.error,
      };
    default:
      return state;
  }
}

export function App() {
  const [state, dispatch] = useReducer(dashboardReducer, initialState);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    // Cancel any in-flight request when unmounting
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const runWeatherFetch = async (city: SelectedLocation, units: Unit): Promise<void> => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    dispatch({ type: 'FETCH_START' });

    try {
      const result: WeatherData = await fetchCurrentWeather(
        city.latitude,
        city.longitude,
        units,
        controller.signal,
      );

      if (controller.signal.aborted) {
        return;
      }

      dispatch({ type: 'FETCH_SUCCESS', weather: result });
    } catch (error: unknown) {
      if (controller.signal.aborted) {
        return;
      }

      const message =
        error instanceof Error && error.message
          ? error.message
          : 'Unable to load weather right now. Please try again.';
      dispatch({ type: 'FETCH_ERROR', error: message });
    }
  };

  const handleSelectCity = (city: SelectedLocation): void => {
    abortControllerRef.current?.abort();
    dispatch({ type: 'SELECT_CITY', city });
  };

  const handleClearCity = (): void => {
    abortControllerRef.current?.abort();
    dispatch({ type: 'CLEAR_CITY' });
  };

  const handleUnitsChange = (nextUnits: Unit): void => {
    dispatch({ type: 'CHANGE_UNITS', units: nextUnits });

    // Re-fetch automatically only when a city is selected and weather was already loaded
    if (state.city && state.status === 'ready') {
      void runWeatherFetch(state.city, nextUnits);
    }
  };

  const handleSearch = (): void => {
    if (!state.city) {
      return;
    }

    void runWeatherFetch(state.city, state.units);
  };

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <section aria-label="Search controls">
        <SearchBar onSelectLocation={handleSelectCity} onClearLocation={handleClearCity} />
        <UnitsSelect value={state.units} onChange={handleUnitsChange} />
        <button
          type="button"
          onClick={handleSearch}
          disabled={!state.city || state.status === 'loading'}
        >
          Search
        </button>
      </section>
      <section aria-label="Weather results">
        <h2>Weather</h2>
        <WeatherCard
          status={state.status}
          data={state.weather}
          units={state.units}
          errorMessage={state.error ?? undefined}
        />
      </section>
    </main>
  );
}
