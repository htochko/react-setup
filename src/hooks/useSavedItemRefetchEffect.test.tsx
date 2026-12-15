// src/hooks/useSavedItemRefetchEffect.test.tsx
import { render, waitFor } from '@testing-library/react';
import type { Dispatch, SetStateAction } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useSavedItemRefetchEffect } from './useSavedItemRefetchEffect';
import { fetchCurrentWeather } from '../services/weather';
import type { SavedLocation } from '../types/savedLocation';

vi.mock('../services/weather', () => ({
  fetchCurrentWeather: vi.fn(),
}));

const sampleItem: SavedLocation = {
  id: 'gluszyca',
  name: 'Głuszyca',
  latitude: 50.68,
  longitude: 16.37,
  units: 'metric',
  status: 'idle',
};

function createSetter(initial: SavedLocation[]) {
  let current = initial;
  const setState: Dispatch<SetStateAction<SavedLocation[]>> = (updater) => {
    current =
      typeof updater === 'function'
        ? (updater as (prev: SavedLocation[]) => SavedLocation[])(current)
        : updater;
  };
  return {
    setState,
    getState: () => current,
  };
}

function RefetchHarness({
  target,
  setSavedLocations,
  onDone,
}: {
  target: SavedLocation | null;
  setSavedLocations: Dispatch<SetStateAction<SavedLocation[]>>;
  onDone: () => void;
}) {
  useSavedItemRefetchEffect(target, setSavedLocations, onDone);
  return null;
}

describe('useSavedItemRefetchEffect', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does nothing when target is null', () => {
    const { setState } = createSetter([sampleItem]);
    const onDone = vi.fn();

    render(<RefetchHarness target={null} setSavedLocations={setState} onDone={onDone} />);

    expect(fetchCurrentWeather).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
  });

  it('updates item to success with fetched weather and calls onDone', async () => {
    vi.mocked(fetchCurrentWeather).mockResolvedValueOnce({
      tempC: 6,
      code: 1,
      fetchedAt: 1765800005000,
    });

    const { setState, getState } = createSetter([sampleItem]);
    const onDone = vi.fn();

    render(<RefetchHarness target={sampleItem} setSavedLocations={setState} onDone={onDone} />);

    await waitFor(() => {
      expect(getState()[0]?.status).toBe('success');
    });
    expect(getState()[0]?.weather).toEqual({
      tempC: 6,
      code: 1,
      fetchedAt: 1765800005000,
    });
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('sets error status on failed refetch and calls onDone', async () => {
    vi.mocked(fetchCurrentWeather).mockRejectedValueOnce(new Error('502 Bad Gateway'));

    const { setState, getState } = createSetter([sampleItem]);
    const onDone = vi.fn();

    render(<RefetchHarness target={sampleItem} setSavedLocations={setState} onDone={onDone} />);

    await waitFor(() => {
      expect(getState()[0]?.status).toBe('error');
    });
    expect(getState()[0]?.error).toBe('502 Bad Gateway');
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('aborts request on unmount and ignores late response', async () => {
    let resolveWeather!: (value: { tempC: number; code: number; fetchedAt: number }) => void;
    let signalRef: AbortSignal | undefined;

    vi.mocked(fetchCurrentWeather).mockImplementationOnce(
      (_lat, _lon, _units, signal) =>
        new Promise((resolve) => {
          signalRef = signal;
          resolveWeather = resolve;
        }),
    );

    const { setState, getState } = createSetter([sampleItem]);
    const onDone = vi.fn();

    const { unmount } = render(
      <RefetchHarness target={sampleItem} setSavedLocations={setState} onDone={onDone} />,
    );

    unmount();
    expect(signalRef?.aborted).toBe(true);

    resolveWeather({ tempC: 11, code: 0, fetchedAt: 1765800009000 });
    await Promise.resolve();

    expect(getState()[0]?.status).toBe('loading');
    expect(onDone).not.toHaveBeenCalled();
  });
});
