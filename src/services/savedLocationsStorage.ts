// src/services/savedLocationsStorage.ts
import type { SavedLocation } from '../types/savedLocation';

export const SAVED_LOCATIONS_STORAGE_KEY = 'weather_dashboard_saved_locations_v1';

export type LocationCoordsKey = Pick<SavedLocation, 'name' | 'latitude' | 'longitude'>;

// Read saved locations safely from storage so corrupted JSON never crashes the app
export function loadSavedLocations(
  storage: Pick<Storage, 'getItem'> = window.localStorage,
  key: string = SAVED_LOCATIONS_STORAGE_KEY,
): SavedLocation[] {
  try {
    const raw = storage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedLocation[]) : [];
  } catch {
    return [];
  }
}

// Persist the full saved locations list as a pure-ish side-effect boundary
export function persistSavedLocations(
  items: SavedLocation[],
  storage: Pick<Storage, 'setItem'> = window.localStorage,
  key: string = SAVED_LOCATIONS_STORAGE_KEY,
): void {
  storage.setItem(key, JSON.stringify(items));
}

export function isLocationSaved(
  locations: SavedLocation[],
  target: LocationCoordsKey | null,
): boolean {
  if (!target) {
    return false;
  }

  return locations.some(
    (item) =>
      item.name === target.name &&
      item.latitude === target.latitude &&
      item.longitude === target.longitude,
  );
}
