// src/types/location.ts
export interface WeatherData {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface SelectedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

export interface SavedLocation extends SelectedLocation {
  weather?: WeatherData;
  //status: Status; // per-item fetch lifecycle
  //error?: string;
}
