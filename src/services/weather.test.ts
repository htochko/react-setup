// src/services/weather.test.ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCurrentWeather } from './weather';

describe('fetchCurrentWeather', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-15T12:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('fetches metric weather by default without imperial query params', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        current: { temperature_2m: 4.5, weather_code: 3 },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const controller = new AbortController();
    const result = await fetchCurrentWeather(50.6, 16.3, 'metric', controller.signal);

    expect(result).toEqual({
      tempC: 4.5,
      code: 3,
      fetchedAt: Date.now(),
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [urlArg, initArg] = fetchMock.mock.calls[0] as [URL, RequestInit];
    expect(urlArg.toString()).toContain('latitude=50.6');
    expect(urlArg.toString()).toContain('longitude=16.3');
    expect(urlArg.toString()).not.toContain('temperature_unit');
    expect(initArg?.signal).toBe(controller.signal);
  });

  it('appends fahrenheit and mph params for imperial units', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        current: { temperature_2m: 68, weather_code: 0 },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchCurrentWeather(40.71, -74.0, 'imperial');

    expect(result.tempC).toBe(68);
    expect(result.code).toBe(0);

    const [urlArg] = fetchMock.mock.calls[0] as [URL];
    expect(urlArg.searchParams.get('temperature_unit')).toBe('fahrenheit');
    expect(urlArg.searchParams.get('wind_speed_unit')).toBe('mph');
  });

  it('throws an error with status code when response is not ok', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
      }),
    );

    await expect(fetchCurrentWeather(50.6, 16.3, 'metric')).rejects.toThrow(
      'Weather request failed (503).',
    );
  });

  it('throws TypeError when current temperature or weather_code is missing or invalid', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({
          current: { temperature_2m: 'bad', weather_code: null },
        }),
      }),
    );

    await expect(fetchCurrentWeather(50.6, 16.3, 'metric')).rejects.toThrow(TypeError);
  });
});
