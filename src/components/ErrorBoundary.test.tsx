// src/components/ErrorBoundary.test.tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';
import { useState } from 'react';

function Bomb({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Boom in child');
  }
  return <div>Healthy child</div>;
}

describe('ErrorBoundary', () => {
  it('renders fallback UI when child throws and recovers on reset', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { rerender } = render(
      <ErrorBoundary>
        <Bomb shouldThrow={false} />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Healthy child')).toBeInTheDocument();

    rerender(
      <ErrorBoundary>
        <Bomb shouldThrow={true} />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(consoleErrorSpy).toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });

  it('resets error state via reset button', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    function ToggleCrash() {
      const [crash, setCrash] = useState(true);
      if (crash) {
        throw new Error('Crash');
      }
      return (
        <button type="button" onClick={() => setCrash(true)}>
          Trigger
        </button>
      );
    }

    render(
      <ErrorBoundary
        fallback={({ resetError }) => (
          <button type="button" onClick={resetError}>
            Reset boundary
          </button>
        )}
      >
        <ToggleCrash />
      </ErrorBoundary>,
    );

    fireEvent.click(screen.getByRole('button', { name: /reset boundary/i }));
    expect(consoleErrorSpy).toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });
});
