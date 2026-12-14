// src/types/workflow.ts
import type { Unit } from '../components/UnitsSelect';
import type { SelectedLocation, WeatherData } from './location';

export interface DashboardState {
  city: SelectedLocation | null;
  units: Unit;
  status: 'idle' | 'loading' | 'ready' | 'error';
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
