// src/services/savedLocationsStorage.test.ts
import { describe, expect, it, vi } from 'vitest';
import {
  isLocationSaved,
  loadSavedLocations,
  persistSavedLocations,
  SAVED_LOCATIONS_STORAGE_KEY,
} from './savedLocationsStorage';
import type { SavedLocation } from '../types/savedLocation';

const berlin: SavedLocation = {
  id: 'berlin',
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.405,
  units: 'metric',
  status: 'success',
};

describe('savedLocationsStorage', () => {
  it('loads empty array when key is missing or JSON is corrupted or non-array', () => {
    const emptyStorage = { getItem: vi.fn().mockReturnValue(null) };
    expect(loadSavedLocations(emptyStorage)).toEqual([]);

    const badJsonStorage = { getItem: vi.fn().mockReturnValue('{broken-json') };
    expect(loadSavedLocations(badJsonStorage)).toEqual([]);

    const objectJsonStorage = { getItem: vi.fn().mockReturnValue('{"not":"an-array"}') };
    expect(loadSavedLocations(objectJsonStorage)).toEqual([]);
  });

  it('loads parsed array when valid JSON is stored', () => {
    const storage = { getItem: vi.fn().mockReturnValue(JSON.stringify([berlin])) };
    expect(loadSavedLocations(storage)).toEqual([berlin]);
    expect(storage.getItem).toHaveBeenCalledWith(SAVED_LOCATIONS_STORAGE_KEY);
  });

  it('persists serialized locations to storage', () => {
    const storage = { setItem: vi.fn() };
    persistSavedLocations([berlin], storage, 'custom_key');

    expect(storage.setItem).toHaveBeenCalledWith('custom_key', JSON.stringify([berlin]));
  });

  it('checks whether a location matches by name and coordinates', () => {
    expect(isLocationSaved([berlin], null)).toBe(false);
    expect(
      isLocationSaved([berlin], {
        name: 'Berlin',
        latitude: 52.52,
        longitude: 13.405,
      }),
    ).toBe(true);
    expect(
      isLocationSaved([berlin], {
        name: 'Berlin',
        latitude: 48.85,
        longitude: 2.35,
      }),
    ).toBe(false);
  });
});
