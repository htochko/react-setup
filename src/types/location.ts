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
