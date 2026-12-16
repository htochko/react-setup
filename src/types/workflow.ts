// src/types/workflow.ts
import type { Unit } from '../types/UOM';
import type { SelectedLocation, WeatherData } from './location';

export interface DashboardState {
  city: SelectedLocation | null;
  units: Unit;
  status: 'idle' | 'loading' | 'success' | 'error';
  weather: WeatherData | null;
  error: string | null;
}

export type DashboardAction =
  | { type: 'SELECT_CITY'; city: SelectedLocation }
  | { type: 'CLEAR_CITY' }
  | { type: 'CHANGE_UNITS'; units: Unit }
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; weather: WeatherData }
  | { type: 'FETCH_ERROR'; error: string };
