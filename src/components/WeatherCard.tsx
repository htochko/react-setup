// src/components/WeatherCard.tsx
import type { Unit } from './UnitsSelect';
import type { WeatherData } from '../types/location';
import type { DashboardState } from '../types/workflow';

interface WeatherCardProps {
  status: DashboardState['status'];
  data: WeatherData | null;
  units: Unit;
  errorMessage?: string;
}

export function WeatherCard({
  status,
  data,
  units,
  errorMessage = 'Failed to load weather data.',
}: WeatherCardProps) {
  // Render distinct UI states for the weather lookup lifecycle
  if (status === 'idle') {
    return <p>Select a city and click Search to load weather.</p>;
  }

  if (status === 'loading') {
    return <p aria-live="polite">Loading weather...</p>;
  }

  if (status === 'error') {
    return <p role="alert">{errorMessage}</p>;
  }

  if (!data) {
    return <p>No weather data available.</p>;
  }

  return (
    <article>
      <h3>
        Code {data.code} · fetched at {data.fetchedAt}
      </h3>
      <p>
        Temperature: {data.tempC} ({units})
      </p>
    </article>
  );
}
