// src/services/weather.ts
import type { Unit } from '../components/UnitsSelect';
import type { WeatherData } from '../types/location';

const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';

interface OpenMeteoCurrentResponse {
  current?: {
    temperature_2m?: number;
    weather_code?: number;
  };
}

export async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  units: Unit,
  signal?: AbortSignal,
): Promise<WeatherData> {
  // Build query parameters for current weather and requested unit system
  const url = new URL(FORECAST_ENDPOINT);
  url.searchParams.set('latitude', String(latitude));
  url.searchParams.set('longitude', String(longitude));
  url.searchParams.set('current', 'temperature_2m,weather_code');

  if (units === 'imperial') {
    url.searchParams.set('temperature_unit', 'fahrenheit');
    url.searchParams.set('wind_speed_unit', 'mph');
  }

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Weather request failed (${response.status}).`);
  }

  const payload = (await response.json()) as OpenMeteoCurrentResponse;
  const temperature = payload.current?.temperature_2m;
  const code = payload.current?.weather_code;

  if (typeof temperature !== 'number' || typeof code !== 'number') {
    throw new Error('Incomplete weather data received.');
  }

  return {
    tempC: temperature,
    code,
    fetchedAt: Date.now(),
  };
}
