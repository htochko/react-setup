// src/components/WeatherCard.tsx
import { useState, type ReactNode } from 'react';
import type { Unit } from './../types/UOM';
import type { WeatherData } from '../types/location';
import type { DashboardState } from '../types/workflow';
import { formatFetchedAt } from '../utils/dateFormat';

interface WeatherCardProps {
  status: DashboardState['status'];
  data: WeatherData | null;
  units: Unit;
  errorMessage?: string;
  children?: ReactNode;
}

export function WeatherCard({
  status,
  data,
  units,
  errorMessage = 'Failed to load weather data.',
  children,
}: WeatherCardProps) {
  const [shouldCrash, setShouldCrash] = useState(false);

  if (shouldCrash) {
    throw new Error('Simulated render crash inside WeatherCard.');
  }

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
        Code {data.code} · fetched at {formatFetchedAt(data.fetchedAt)}
      </h3>
      <button
        className="test"
        type="button"
        onClick={() => setShouldCrash(true)}
        aria-label="Test Error (WeatherCard)"
      >
        💥
      </button>
      <p>
        Temperature: {data.tempC} ({units})
      </p>
      {children}
    </article>
  );
}
