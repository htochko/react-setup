// src/router.test.ts
import { describe, expect, it } from 'vitest';
import { validateCharactersSearch } from './router';

describe('validateCharactersSearch', () => {
  it('returns defaults when params are missing', () => {
    expect(validateCharactersSearch({})).toEqual({
      page: 1,
      search: undefined,
    });
  });

  it('normalizes invalid, zero, negative, or non-integer page values to 1', () => {
    expect(validateCharactersSearch({ page: 'abc' }).page).toBe(1);
    expect(validateCharactersSearch({ page: '0' }).page).toBe(1);
    expect(validateCharactersSearch({ page: '-3' }).page).toBe(1);
    expect(validateCharactersSearch({ page: '1.5' }).page).toBe(1);
    expect(validateCharactersSearch({ page: true }).page).toBe(1);
  });

  it('parses valid numeric strings and numbers for page', () => {
    expect(validateCharactersSearch({ page: '2' }).page).toBe(2);
    expect(validateCharactersSearch({ page: 4 }).page).toBe(4);
  });

  it('trims search and drops empty or non-string values', () => {
    expect(validateCharactersSearch({ search: '  kolobok  ' }).search).toBe('kolobok');
    expect(validateCharactersSearch({ search: '   ' }).search).toBeUndefined();
    expect(validateCharactersSearch({ search: '' }).search).toBeUndefined();
    expect(validateCharactersSearch({ search: 123 }).search).toBeUndefined();
  });
});
