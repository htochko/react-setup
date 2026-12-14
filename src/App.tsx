// src/App.tsx
import { useReducer } from 'react';
import { SearchBar } from './components/SearchBar';
import { UOM_METRIC, UnitsSelect, type Unit } from './components/UnitsSelect';
import { WeatherCard } from './components/WeatherCard';
import type { SelectedLocation, WeatherData } from './types/location';
import type { DashboardAction, DashboardState } from './types/workflow';

const initialState: DashboardState = {
  city: null,
  units: UOM_METRIC,
  status: 'idle',
  weather: null,
};

function dashboardReducer(state: DashboardState, action: DashboardAction): DashboardState {
  // Keep location, unit selection, and weather status in sync
  switch (action.type) {
    case 'SELECT_CITY':
      return { ...state, city: action.city, weather: null, status: 'idle' };
    case 'CHANGE_UNITS':
      return { ...state, units: action.units };
    case 'FETCH_START':
      return { ...state, status: 'loading' };
    case 'FETCH_SUCCESS':
      return { ...state, status: 'ready', weather: action.weather };
    case 'FETCH_ERROR':
      return { ...state, status: 'error', weather: null };
    default:
      return state;
  }
}

export function App() {
  const [state, dispatch] = useReducer(dashboardReducer, initialState);

  const handleSearch = (): void => {
    if (!state.city) {
      return;
    }

    dispatch({ type: 'FETCH_START' });

    // Pass state.city.latitude, state.city.longitude, and state.units to your weather fetcher
    const result: WeatherData = {
      tempC: 10,
      code: 1,
      fetchedAt: Date.now(),
    };
    dispatch({ type: 'FETCH_SUCCESS', weather: result });
  };

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <section aria-label="Search controls">
        <SearchBar
          onSelectLocation={(city: SelectedLocation) => dispatch({ type: 'SELECT_CITY', city })}
        />
        <UnitsSelect
          value={state.units}
          onChange={(units: Unit) => dispatch({ type: 'CHANGE_UNITS', units })}
        />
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
        <WeatherCard status={state.status} data={state.weather} units={state.units} />
      </section>
    </main>
  );
}
