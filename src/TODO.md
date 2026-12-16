<!-- TODO.md -->

# Project Refinement & Test Coverage Checklist

## 1. Error Handling in Geocoding (`SearchBar.tsx`)

- [ ] Wrap `searchCities` calls in `try / catch` (or attach `.catch()`) to prevent unhandled promise rejections on network or API failures.
- [ ] Reset suggestions cleanly and display a user-facing error state when geocoding fails, ignoring aborted requests.
- [ ] Add unit tests in `SearchBar.test.tsx` verifying graceful error recovery when `searchCities` rejects.

## 2. Saved Locations Architecture & Unit-Aware Persistence (`Feature 5`)

- [ ] Update `isLocationSaved` in `src/services/savedLocationsStorage.ts` to check composite uniqueness (`id` + `units` via `getSavedLocationKey`), allowing the same city to be saved separately in `metric` and `imperial`.
- [ ] Include currently loaded weather data (`weather: state.weather ?? undefined`) immediately when dispatching `ADD` so saved cards render cached weather without requiring a manual refetch.
- [ ] Wire `savedLocationsReducer` back into `App.tsx` alongside `useLocalStorage` (hydrating initial state from storage and persisting updates cleanly on state changes).

## 3. Declarative Data Fetching & Cancellation via `useEffect` (`Feature 6`)

- [ ] Replace imperative fetch calls inside event handlers in `App.tsx` with `useMainWeatherEffect` for primary city/unit weather requests.
- [ ] Integrate `useSavedItemRefetchEffect` for per-item saved location refreshes so each card manages its own `loading → success/error` lifecycle and supports `AbortController` cleanup on unmount or rapid re-triggers.
- [ ] Remove obsolete imperative fetch helpers (`runWeatherFetch`, standalone `refetchSavedLocation` handler calls) once hooks are active.

## 4. Unit Tests & CI Coverage Thresholds (`Feature 8`)

- [ ] Verify baseline `App.test.tsx` passes with mocked network calls.
- [ ] Extract main dashboard reducer from `App.tsx` into `src/state/dashboardReducer.ts` and cover all action transitions (`SELECT_CITY`, `CLEAR_CITY`, `CHANGE_UNITS`, `FETCH_START`, `FETCH_SUCCESS`, `FETCH_ERROR`).
- [ ] Add Vitest + RTL tests for `useLocalStorage`, `savedLocationsReducer`, `SearchBar`, `WeatherCard`, and `App` integration flows.
- [ ] Ensure global coverage clears CI thresholds (`statements ≥ 80%`, `lines ≥ 80%`, `functions ≥ 50%`, `branches ≥ 50%`) with zero real network requests.
