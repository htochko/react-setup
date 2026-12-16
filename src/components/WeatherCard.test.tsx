// src/components/WeatherCard.test.tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { WeatherCard } from './WeatherCard';

describe('WeatherCard', () => {
  it('renders idle, loading, error, and missing-data states', () => {
    const { rerender } = render(<WeatherCard status="idle" data={null} units="metric" />);
    expect(screen.getByText('Select a city and click Search to load weather.')).toBeInTheDocument();

    rerender(<WeatherCard status="loading" data={null} units="metric" />);
    expect(screen.getByText('Loading weather...')).toBeInTheDocument();

    rerender(
      <WeatherCard status="error" data={null} units="metric" errorMessage="API unavailable" />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('API unavailable');

    rerender(<WeatherCard status="success" data={null} units="metric" />);
    expect(screen.getByText('No weather data available.')).toBeInTheDocument();
  });

  it('renders weather details, units, and optional children on success', () => {
    render(
      <WeatherCard
        status="success"
        data={{ tempC: 7, code: 1, fetchedAt: 1765800000000 }}
        units="metric"
      >
        <button type="button">Save city</button>
      </WeatherCard>,
    );

    expect(screen.getByText(/Code 1 · fetched at/)).toBeInTheDocument();
    expect(screen.getByText('Temperature: 7 (metric)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save city' })).toBeInTheDocument();
  });

  it('throws when Test Error (WeatherCard) button is clicked', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <WeatherCard
        status="success"
        data={{ tempC: 7, code: 1, fetchedAt: 1765800000000 }}
        units="metric"
      />,
    );

    expect(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Test Error (WeatherCard)' }));
    }).toThrow('Simulated render crash inside WeatherCard.');

    consoleErrorSpy.mockRestore();
  });
});
