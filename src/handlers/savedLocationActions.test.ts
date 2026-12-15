// src/handlers/savedLocationActions.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Dispatch, SetStateAction } from 'react';
import { refetchSavedLocation, removeSavedLocation } from './savedLocationActions';
import { fetchCurrentWeather } from '../services/weather';
import { persistSavedLocations } from '../services/savedLocationsStorage';
import type { SavedLocation } from '../types/savedLocation';

vi.mock('../services/weather', () => ({
  fetchCurrentWeather: vi.fn(),
}));

vi.mock('../services/savedLocationsStorage', () => ({
  persistSavedLocations: vi.fn(),
}));

const sampleItem: SavedLocation = {
  id: 'wroclaw',
  name: 'Wrocław',
  latitude: 51.1,
  longitude: 17.03,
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

describe('savedLocationActions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('removes matching location by id and units and persists list', () => {
    const otherUnits: SavedLocation = { ...sampleItem, units: 'imperial' };
    const { setState, getState } = createSetter([sampleItem, otherUnits]);

    removeSavedLocation(setState, { id: 'wroclaw', units: 'metric' });

    expect(getState()).toEqual([otherUnits]);
    expect(persistSavedLocations).toHaveBeenCalledWith([otherUnits]);
  });

  it('refetches saved location weather and sets success status', async () => {
    vi.mocked(fetchCurrentWeather).mockResolvedValueOnce({
      tempC: 8,
      code: 2,
      fetchedAt: 1765800001000,
    });

    const { setState, getState } = createSetter([sampleItem]);
    await refetchSavedLocation(setState, sampleItem);

    expect(getState()[0]).toMatchObject({
      id: 'wroclaw',
      units: 'metric',
      status: 'success',
      error: undefined,
      weather: { tempC: 8, code: 2, fetchedAt: 1765800001000 },
    });
  });

  it('sets error status when refetch fails', async () => {
    vi.mocked(fetchCurrentWeather).mockRejectedValueOnce(new Error('Timeout'));

    const { setState, getState } = createSetter([sampleItem]);
    await refetchSavedLocation(setState, sampleItem);

    expect(getState()[0]).toMatchObject({
      status: 'error',
      error: 'Timeout',
    });
  });

  it('skips state update when aborted via signal', async () => {
    const controller = new AbortController();
    vi.mocked(fetchCurrentWeather).mockImplementationOnce(async () => {
      controller.abort();
      return { tempC: 15, code: 0, fetchedAt: 1765800002000 };
    });

    const { setState, getState } = createSetter([sampleItem]);
    await refetchSavedLocation(setState, sampleItem, controller.signal);

    expect(getState()[0]?.status).toBe('loading');
  });
});
