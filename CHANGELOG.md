# Decision log — Weather Dashboard (Task 1)

## Feature 1 — State management for saved locations and per-item fetch lifecycle

- **Did:** Verified project tooling (`pnpm lint` / `pnpm format`), reviewed semantic element structure for `SearchBar` options, and modeled the search vs. saved-locations state flow (`searchQuery`, `optionsMode`, `selectedLocation`).
- **Options considered:** `useState` vs. `useReducer` for `SavedLocation[]` and its `idle → loading → success/error` lifecycle, weighing transition consistency, isolated unit testability, and boilerplate against `docs/hooks.md` (_Basic Hooks_ and _Advanced Hooks_).
- **Decision & justification:** Chose `useReducer` — for the sake to put SavedLocation[] hanling and sync weather data in a single transaction (alongside wanting hands-on practice with `useReducer`).
- **Concepts explained:** Why `useReducer` is about centralizing state transitions and testing pure updates rather than avoiding extra renders (which React already batches); separating raw input text from confirmed selection (`selectedLocation`) and option source (`search` vs. `saved`).
- **TODO:** Implement Feature 2 layout, controlled search input, and units selector, then build saved locations + `useLocalStorage` + `useEffect` fetching.

## Feature 2: Layout, Search Controls, Units Selector & Weather Status Flow

### What Was Done

- Aligned `App`, `SearchBar`, `UnitsSelect`, and `WeatherCard` around `useReducer` (`DashboardState` and `DashboardAction`) and shared types (`SelectedLocation`, `WeatherData`).
- Added controlled city search input handling, unit selection (`metric` / `imperial`), and a `Search` action trigger in the search controls area.
- Structured `WeatherCard` to render distinct states (`idle`, `loading`, `error`, and `ready`/data) and fixed JSX/lint/type issues (including `import type` and non-mutating array sorting).

### Key Decisions & Rationale

- **Keep `weather` separate from `SelectedLocation`:** `SelectedLocation` represents a geographic place (`id`, `name`, `latitude`, `longitude`), while `weather` depends on query time and selected `units`. Keeping them separate avoids mutating or rebuilding location objects when units change or a new lookup runs.
- **Centralize dashboard transitions in `useReducer`:** Grouping `city`, `units`, `status`, and `weather` under `dashboardReducer` makes state resets (such as clearing stale weather when picking a new city) explicit and predictable.
- **Use `import type` for TypeScript types/interfaces:** Interfaces and type aliases are erased at runtime, so explicit `import type` avoids runtime module import errors and satisfies strict lint/bundler rules.

### Concepts Explained by AI

- Why `switch` statements cannot be placed directly inside JSX `{...}` blocks (JSX expects expressions, not statements) and how to extract render helpers or status maps.
- Why rendering a plain object directly as a React child throws a runtime error (`Objects are not valid as a React child`) and how to render primitives/fields safely.
- How `useReducer` coordinates interdependent UI state (`city`, `units`, `status`, `weather`) compared to scattered `useState` calls.
- Why `import type` matters when importing interfaces/types across modules in Vite/TypeScript setups.

## Feature 3: Current Weather Fetch, Loading State & Error Handling

### What Was Done

- Created `src/services/weather.ts` with `fetchCurrentWeather` targeting Open-Meteo's forecast endpoint (`https://api.open-meteo.com/v1/forecast`), supporting `AbortSignal` and unit query parameters (`temperature_unit=fahrenheit`, `wind_speed_unit=mph` for `imperial`).
- Extended `DashboardState` and `DashboardAction` in `src/types/workflow.ts` with `error: string | null` and `{ type: "CLEAR_CITY" }` to manage the full fetch lifecycle in `dashboardReducer`.
- Connected `App.tsx` to `fetchCurrentWeather` with `useRef<AbortController | null>`, cancelling stale/unmounted requests, displaying a loading state while fetching, rendering human-readable error messages without polluting the console, and automatically re-fetching when units change on an already loaded city.

### Key Decisions & Rationale

- **Separate geocoding and weather services without a premature `src/api/` layer:** Open-Meteo uses distinct hosts for geocoding (`geocoding-api.open-meteo.com`) and forecasts (`api.open-meteo.com`). Keeping `fetchCurrentWeather` directly in `src/services/weather.ts` avoids unnecessary boilerplate while keeping transport/domain logic decoupled from React components.
- **Store `error` inside `DashboardState` and use payload-free `{ type: "CLEAR_CITY" }`:** Centralizing `status`, `weather`, and `error` inside `dashboardReducer` guarantees that starting a new search, selecting/clearing a city, or failing a fetch always resets stale error/weather state atomically.
- **Cancel in-flight requests with `AbortController`:** Aborting outdated fetches on city change, rapid re-submits, or unmount prevents race conditions and avoids treating intentional cancellations as user-facing errors.

### Concepts Explained by AI

- How Open-Meteo handles unit systems via dedicated query parameters (`temperature_unit`, `wind_speed_unit`) on `api.open-meteo.com/v1/forecast` rather than a single `units` flag.
- When to defer creating a separate `src/api/` wrapper until multiple endpoints share cross-cutting transport logic.
- Managing request cancellation with `AbortController` + `useRef` in React so `AbortError` does not trigger error UI or noisy console logs.
- Designing discriminated union actions in `useReducer` (`{ type: "CLEAR_CITY" }` without redundant `city: null` payloads).

## 2026-12-15 — Feature 4: Saved locations list, per-item refetch, and selection sync

- **Did:** Implemented the saved-locations list using `SavedLocation` with per-item `units` and fetch lifecycle (`idle` → `loading` → `success`/`error`), key matching by `${id}:${units}`, `isToday` check in `src/utils/dateFormat.ts`, selection sync with `SearchBar` (`selectedCityName` and `skipNextSearch`), individual item refetch and removal, and `localStorage` persistence.
- **Options considered:** Managing `SavedLocation[]` via `useState` vs. a pure `savedLocationsReducer` with `useReducer` for grouped per-item transitions (`ADD`, `REMOVE`, `REFETCH_START`, `REFETCH_SUCCESS`, `REFETCH_ERROR`, `HYDRATE`).
- **Decision & justification:** Kept `savedLocationsReducer` with `useReducer` so list mutations and per-item weather updates stay in pure, testable transitions, while keeping `savedOptionsOpen` in `useState` as local UI state and synchronizing `SearchBar` / `UnitsSelect` on selection.
- **Concepts explained:** Why `units` belongs per saved entry (`${id}:${units}` uniqueness) instead of only by city `id`, why `isToday` avoids redundant requests when cached weather is from today, and how `skipNextSearch` prevents extra geocoding calls when restoring a city name externally.
- **TODO:** Verify field names across `WeatherData` / `SavedLocation` in `src/App.tsx`, run tests/build checks, and deploy the app.

## Feature 5: Persistence via a custom `useLocalStorage` hook

- **Did:** Custom hook implemented which can be reused over application for localStorage data manipilation
- **TODO:** Check overall application for inconsistency, find potential edge case where can errors occur and prevent from application crash, tests/build checks, and deploy the app.

## Feature 6: Data fetching via `useEffect`, cleanup & `useLocalStorage` sync

- **Did:** new Custom hooks added (`useMainWeatherEffect`, `useSavedItemRefetchEffect`) with `loading → success / error` flow management, resetting via `AbortController`.
- **TODO:** Find and prevent where data flow can be interrupted via absense of network connection, cover edge cases with tests

### Feature 7: Error Boundary

- **Did:** new Custom hooks added overall application, WeatherCard and SavedLocationsList components are wrapped with own Boundary
- **TODO:** Hide test buttons under test mode, apply styling, cover funstions with tests

### Feature 8: Unit tests

- **Did:** most components, hooks, services are covered with tests now
- **TODO:** Hide test buttons under test mode, apply styling, cover App.tsx with more funstions with tests

### Minimal styling

- **Did:** minimal styling add fur convinience of use
- **TODO:** Hide test buttons under test mode, cover App.tsx with more funstions with tests
