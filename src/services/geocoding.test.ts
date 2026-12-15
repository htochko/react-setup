// src/services/geocoding.test.ts
import { afterEach, describe, expect, it, vi } from 'vitest';
import { searchCities } from './geocoding';

describe('searchCities', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns empty array for short queries or postal-like patterns without calling fetch', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(searchCities('a')).resolves.toEqual([]);
    await expect(searchCities('58-340')).resolves.toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('filters populated places, sorts by population descending, and passes countryCode', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        results: [
          { id: 1, name: 'Small Village', population: 500, feature_code: 'PPL' },
          { id: 2, name: 'Peak', population: 2000, feature_code: 'PK' },
          { id: 3, name: 'Big City', population: 120000, feature_code: 'PPLA2' },
        ],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const results = await searchCities('Wałbrzych', 'PL');

    expect(results.map((r) => r.name)).toEqual(['Big City', 'Small Village']);
    const [urlArg] = fetchMock.mock.calls[0] as [URL];
    expect(urlArg.searchParams.get('countryCode')).toBe('PL');
  });

  it('throws when geocoding response is not ok', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      }),
    );

    await expect(searchCities('Warsaw')).rejects.toThrow('Geocoding request failed: 500');
  });
});
