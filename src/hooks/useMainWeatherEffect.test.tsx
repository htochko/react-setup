// src/hooks/useMainWeatherEffect.test.tsx
import { render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useMainWeatherEffect, type MainFetchRequest } from './useMainWeatherEffect';
import { fetchCurrentWeather } from '../services/weather';
import type { DashboardAction } from '../types/workflow';

vi.mock('../services/weather', () => ({
  fetchCurrentWeather: vi.fn(),
}));

const sampleRequest: MainFetchRequest = {
  city: { id: 'gluszyca', name: 'Głuszyca', latitude: 50.68, longitude: 16.37 },
  units: 'metric',
  nonce: 1,
};

function HookHarness({
  request,
  dispatch,
  onSuccess,
}: {
  request: MainFetchRequest | null;
  dispatch: (action: DashboardAction) => void;
  onSuccess?: (
    req: MainFetchRequest,
    data: { tempC: number; code: number; fetchedAt: number },
  ) => void;
}) {
  useMainWeatherEffect(request, dispatch, onSuccess);
  return null;
}

describe('useMainWeatherEffect', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does nothing when request is null', () => {
    const dispatch = vi.fn();
    render(<HookHarness request={null} dispatch={dispatch} />);

    expect(dispatch).not.toHaveBeenCalled();
    expect(fetchCurrentWeather).not.toHaveBeenCalled();
  });

  it('dispatches FETCH_START, FETCH_SUCCESS, and calls onSuccess', async () => {
    const weather = { tempC: 3, code: 1, fetchedAt: 1765800000000 };
    vi.mocked(fetchCurrentWeather).mockResolvedValueOnce(weather);

    const dispatch = vi.fn();
    const onSuccess = vi.fn();

    render(<HookHarness request={sampleRequest} dispatch={dispatch} onSuccess={onSuccess} />);

    expect(dispatch).toHaveBeenCalledWith({ type: 'FETCH_START' });

    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledWith({ type: 'FETCH_SUCCESS', weather });
    });
    expect(onSuccess).toHaveBeenCalledWith(sampleRequest, weather);
  });

  it('dispatches FETCH_ERROR when fetchCurrentWeather rejects', async () => {
    vi.mocked(fetchCurrentWeather).mockRejectedValueOnce(new Error('Network down'));

    const dispatch = vi.fn();
    render(<HookHarness request={sampleRequest} dispatch={dispatch} />);

    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledWith({
        type: 'FETCH_ERROR',
        error: 'Network down',
      });
    });
  });

  it('aborts in-flight request on unmount and ignores late resolution', async () => {
    let resolveFetch!: (value: { tempC: number; code: number; fetchedAt: number }) => void;
    let capturedSignal: AbortSignal | undefined;

    vi.mocked(fetchCurrentWeather).mockImplementationOnce(
      (_lat, _lon, _units, signal) =>
        new Promise((resolve) => {
          capturedSignal = signal;
          resolveFetch = resolve;
        }),
    );

    const dispatch = vi.fn();
    const { unmount } = render(<HookHarness request={sampleRequest} dispatch={dispatch} />);

    unmount();
    expect(capturedSignal?.aborted).toBe(true);

    resolveFetch({ tempC: 10, code: 0, fetchedAt: 1765800000000 });
    await Promise.resolve();

    expect(dispatch).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'FETCH_SUCCESS' }));
  });
});
