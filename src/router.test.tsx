// src/router.test.tsx
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacterById, fetchCharacters } from './api/characers';
import { NotFoundPage } from './pages/not-found/NotFoundPage';
import { routeTree, validateCharactersSearch } from './router';

vi.mock('./api/characers', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./api/characers')>();
  return {
    ...actual,
    fetchCharacters: vi.fn(),
    fetchCharacterById: vi.fn(),
  };
});

const mockedFetchCharacters = vi.mocked(fetchCharacters);
const mockedFetchCharacterById = vi.mocked(fetchCharacterById);

function renderApp(initialEntry: string) {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialEntry] }),
    defaultNotFoundComponent: NotFoundPage,
  });

  render(<RouterProvider router={router} />);
  return { router };
}

describe('router', () => {
  beforeEach(() => {
    mockedFetchCharacters.mockReset();
    mockedFetchCharacterById.mockReset();
    mockedFetchCharacters.mockResolvedValue({
      results: [],
      info: { count: 0, pages: 1, next: null, prev: null },
    } as unknown as Awaited<ReturnType<typeof fetchCharacters>>);
  });

  it('validates search params safely', () => {
    expect(validateCharactersSearch({ page: '3', search: '  rick  ' })).toEqual({
      page: 3,
      search: 'rick',
    });
    expect(validateCharactersSearch({ page: -1, search: '   ' })).toEqual({
      page: 1,
      search: undefined,
    });
    expect(validateCharactersSearch({ page: true })).toEqual({
      page: 1,
      search: undefined,
    });
  });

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

  it('renders /about', async () => {
    renderApp('/about');
    expect(await screen.findByRole('heading', { name: /about/iu })).toBeInTheDocument();
  });

  it('renders 404 page on unknown routes', async () => {
    renderApp('/does-not-exist');
    expect(await screen.findByRole('heading', { name: /404/iu })).toBeInTheDocument();
  });
});
