// src/utils/dateFormat.test.ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatFetchedAt, isToday } from './dateFormat';

describe('dateFormat utils', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-15T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('formatFetchedAt', () => {
    it('formats millisecond timestamps into a time string', () => {
      const ms = new Date('2026-12-15T10:30:45Z').getTime();
      const formatted = formatFetchedAt(ms);

      expect(typeof formatted).toBe('string');
      expect(formatted.length).toBeGreaterThan(0);
    });

    it('normalizes Unix timestamps in seconds to milliseconds', () => {
      const seconds = Math.floor(new Date('2026-12-15T10:30:45Z').getTime() / 1000);
      const fromSeconds = formatFetchedAt(seconds);
      const fromMs = formatFetchedAt(seconds * 1000);

      expect(fromSeconds).toBe(fromMs);
    });

    it('falls back to stringified timestamp when date is invalid', () => {
      expect(formatFetchedAt(Number.NaN)).toBe('NaN');
    });
  });

  describe('isToday', () => {
    it('returns false when timestamp is missing or falsy', () => {
      expect(isToday()).toBe(false);
      expect(isToday(0)).toBe(false);
    });

    it('returns true for a timestamp on the current calendar day', () => {
      const todayMorning = new Date('2026-12-15T06:15:00').getTime();
      expect(isToday(todayMorning)).toBe(true);
    });

    it('returns false for a timestamp from another day', () => {
      const yesterday = new Date('2026-12-14T23:59:59').getTime();
      expect(isToday(yesterday)).toBe(false);
    });
  });
});
