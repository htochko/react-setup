// src/state/savedLocationsReducer.test.ts
import { describe, expect, it } from 'vitest';
import { getSavedLocationKey, savedLocationsReducer } from './savedLocationsReducer';
import type { SavedLocation } from '../types/savedLocation';

const berlinMetric: SavedLocation = {
  id: 'berlin',
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.405,
  units: 'metric',
  status: 'idle',
};

describe('savedLocationsReducer', () => {
  it('builds composite key by id and units', () => {
    expect(getSavedLocationKey('berlin', 'metric')).toBe('berlin:metric');
    expect(getSavedLocationKey('berlin', 'imperial')).toBe('berlin:imperial');
  });

  it('hydrates and adds unique locations with proper initial status', () => {
    const hydrated = savedLocationsReducer([], {
      type: 'HYDRATE',
      items: [berlinMetric],
    });
    expect(hydrated).toHaveLength(1);

    const duplicate = savedLocationsReducer(hydrated, {
      type: 'ADD',
      location: { ...berlinMetric },
    });
    expect(duplicate).toHaveLength(1);

    const imperialItem = savedLocationsReducer(hydrated, {
      type: 'ADD',
      location: {
        ...berlinMetric,
        units: 'imperial',
        weather: { tempC: 50, code: 1, fetchedAt: 1700000000000 },
      },
    });
    expect(imperialItem).toHaveLength(2);
    expect(imperialItem[1]?.status).toBe('success');
  });

  it('handles refetch lifecycle and removal', () => {
    const start = savedLocationsReducer([berlinMetric], {
      type: 'REFETCH_START',
      id: 'berlin',
      units: 'metric',
    });
    expect(start[0]?.status).toBe('loading');

    const success = savedLocationsReducer(start, {
      type: 'REFETCH_SUCCESS',
      id: 'berlin',
      units: 'metric',
      weather: { tempC: 12, code: 0, fetchedAt: 1700000005000 },
    });
    expect(success[0]?.status).toBe('success');
    expect(success[0]?.weather?.tempC).toBe(12);

    const errored = savedLocationsReducer(success, {
      type: 'REFETCH_ERROR',
      id: 'berlin',
      units: 'metric',
      error: 'Network timeout',
    });
    expect(errored[0]?.status).toBe('error');
    expect(errored[0]?.error).toBe('Network timeout');

    const removed = savedLocationsReducer(errored, {
      type: 'REMOVE',
      id: 'berlin',
      units: 'metric',
    });
    expect(removed).toHaveLength(0);
  });
});
