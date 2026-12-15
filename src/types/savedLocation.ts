// src/types/savedLocation.ts
import type { SelectedLocation } from './location';
import type { Unit } from './UOM';
import type { WeatherData } from './location';
import type { DashboardState } from '../types/workflow';

export interface SavedLocation extends SelectedLocation {
  units: Unit;
  weather?: WeatherData;
  status: DashboardState['status'];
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
  | { type: 'REFETCH_SUCCESS'; id: string; units: Unit; weather: WeatherData }
  | { type: 'REFETCH_ERROR'; id: string; units: Unit; error: string };
