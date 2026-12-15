// src/App.tsx
import { useEffect, useReducer, useRef, useState } from 'react';
import { SearchBar } from './components/SearchBar';
import { UnitsSelect } from './components/UnitsSelect';
import { UOM_METRIC, type Unit } from './types/UOM';
import { WeatherCard } from './components/WeatherCard';
import { fetchCurrentWeather } from './services/weather';
import type { SelectedLocation, WeatherData } from './types/location';
import type { DashboardAction, DashboardState } from './types/workflow';
import { isLocationSaved, persistSavedLocations } from './services/savedLocationsStorage';
import { getSavedLocationKey } from './state/savedLocationsReducer';
import { refetchSavedLocation, removeSavedLocation } from './handlers/savedLocationActions';
import type { SavedLocation } from './types/savedLocation';
import { isToday } from './utils/dateFormat';
import { useLocalStorage } from './hooks/useLocalStorage';
import { SAVED_LOCATIONS_STORAGE_KEY } from './services/savedLocationsStorage';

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
        status: 'success',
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
  const [savedLocations, setSavedLocations] = useLocalStorage<SavedLocation[]>(
    SAVED_LOCATIONS_STORAGE_KEY,
    [],
  );
  const [savedOptionsOpen, setSavedOptionsOpen] = useState(false);
  // Sync reducer-managed savedLocations into localStorage via useLocalStorage
  const [, setPersistedLocations] = useLocalStorage<SavedLocation[]>(
    SAVED_LOCATIONS_STORAGE_KEY,
    [],
  );

  useEffect(() => {
    setPersistedLocations(savedLocations);
  }, [savedLocations, setPersistedLocations]);

  // Sync savedLocations changes to localStorage
  useEffect(() => {
    try {
      persistSavedLocations(savedLocations);
    } catch {
      // Keep console clean if storage write fails
    }
  }, [savedLocations]);

  useEffect(() => {
    // Cancel any in-flight request when unmounting
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleOpenSavedDataset = (): void => {
    if (savedLocations.length === 0) {
      setSavedOptionsOpen(false);
      return;
    }
    setSavedOptionsOpen((prev) => !prev);
  };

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

      // Update cached weather if this city + units pair exists in savedLocations
      if (isLocationSaved(savedLocations, { ...city })) {
        setSavedLocations((prev) =>
          prev.map((item) =>
            item.id === city.id && item.units === units
              ? {
                  ...item,
                  weather: {
                    tempC: result.tempC,
                    code: result.code,
                    fetchedAt: result.fetchedAt,
                  },
                }
              : item,
          ),
        );
      }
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
    if (state.city && state.status === 'success') {
      void runWeatherFetch(state.city, nextUnits);
    }
  };

  const handleSearch = (): void => {
    if (!state.city) {
      return;
    }

    void runWeatherFetch(state.city, state.units);
  };

  const handleAddSavedLocation = (): void => {
    if (!state.city || isLocationSaved(savedLocations, state.city)) {
      return;
    }

    const nextLocation: SavedLocation = {
      ...state.city,
      units: state.units,
      status: state.status,
    };

    setSavedLocations((prev) => [...prev, nextLocation]);
  };

  const handleSelectSavedLocation = (item: SavedLocation): void => {
    abortControllerRef.current?.abort();
    setSavedOptionsOpen(false);

    const selectedCity: SelectedLocation = {
      id: item.id,
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
    };

    dispatch({ type: 'SELECT_CITY', city: selectedCity });
    dispatch({ type: 'CHANGE_UNITS', units: item.units });

    if (item.weather && isToday(item.weather.fetchedAt)) {
      dispatch({
        type: 'FETCH_SUCCESS',
        weather: {
          ...item.weather,
          temperature: item.weather.tempC,
          weatherCode: item.weather.code,
        } as WeatherData,
      });
      return;
    }

    void runWeatherFetch(selectedCity, item.units);
  };

  const canSaveCurrentCity =
    state.status === 'success' &&
    state.city !== null &&
    !isLocationSaved(savedLocations, { ...state.city });

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <section aria-label="Search controls">
        <SearchBar
          selectedCityName={state.city?.name}
          onSelectLocation={handleSelectCity}
          onClearLocation={handleClearCity}
        />
        <UnitsSelect value={state.units} onChange={handleUnitsChange} />
        <button
          type="button"
          onClick={handleOpenSavedDataset}
          title="Saved locations"
          disabled={savedLocations.length === 0}
        >
          {` ♥ `}
        </button>
        <button
          type="button"
          onClick={handleSearch}
          disabled={!state.city || state.status === 'loading'}
        >
          Search
        </button>
        {savedOptionsOpen && savedLocations.length > 0 && (
          <ul className="saved-dataset-options">
            {savedLocations.map((item) => (
              <li key={getSavedLocationKey(item.id, item.units)}>
                <button type="button" onClick={() => handleSelectSavedLocation(item)}>
                  {item.name} ({item.units})
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Weather results">
        <h2>Weather</h2>
        <WeatherCard
          status={state.status}
          data={state.weather}
          units={state.units}
          errorMessage={state.error ?? undefined}
        >
          {canSaveCurrentCity && (
            <button
              type="button"
              onClick={handleAddSavedLocation}
              title="add to saved locations"
              aria-label="add to saved locations"
            >
              ♥ Add to saved locations
            </button>
          )}
        </WeatherCard>
      </section>

      {savedLocations.length > 0 && (
        <section aria-label="Saved locations">
          <h2>Saved Locations</h2>
          <ul>
            {savedLocations.map((item) => (
              <li key={getSavedLocationKey(item.id, item.units)}>
                <span>
                  {item.name} ({item.units}) — {item.status}
                  {item.weather ? `: ${item.weather.tempC}°` : ''}
                  {item.error ? ` (${item.error})` : ''}
                </span>
                <button
                  type="button"
                  disabled={item.status === 'loading'}
                  onClick={() => void refetchSavedLocation(setSavedLocations, item)}
                >
                  {item.status === 'loading' ? 'Refreshing...' : 'Refetch'}
                </button>
                <button type="button" onClick={() => removeSavedLocation(setSavedLocations, item)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
