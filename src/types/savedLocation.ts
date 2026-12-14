// src/types/savedLocation.ts
import type { SelectedLocation } from './location';
import { type Unit } from './UOM';

export type ItemStatus = 'idle' | 'loading' | 'success' | 'error';

export interface CachedWeather {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation extends SelectedLocation {
  units: Unit;
  weather?: CachedWeather;
  status: ItemStatus;
  error?: string;
}

export type SavedLocationsAction =
  | { type: 'HYDRATE'; items: SavedLocation[] }
  | {
      type: 'ADD';
      location: Omit<SavedLocation, 'status' | 'error'>;
    }
  | { type: 'REMOVE'; id: string; units: Unit }
  | { type: 'REFETCH_START'; id: string; units: Unit }
  | { type: 'REFETCH_SUCCESS'; id: string; units: Unit; weather: CachedWeather }
  | { type: 'REFETCH_ERROR'; id: string; units: Unit; error: string };
