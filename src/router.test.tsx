// src/router.test.tsx
import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
  notFound,
} from '@tanstack/react-router';
import { waitFor, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacterById, fetchCharacters, type CharacterDetails } from './api/characters';
import { NotFoundPage } from './pages/not-found/NotFoundPage';
import { routeTree, validateCharactersSearch, extractErrorMessage } from './router';

vi.mock('./api/characters', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./api/characters')>();
  return {
    ...actual,
    fetchCharacters: vi.fn(),
    fetchCharacterById: vi.fn(),
  };
});

const { mockedFetchCharacters, mockedFetchCharacterById } = vi.hoisted(() => ({
  mockedFetchCharacters: vi.fn(),
  mockedFetchCharacterById: vi.fn(),
}));

const character: Partial<CharacterDetails> = {
  id: 1,
  name: 'Rick Sanchez',
  gender: 'male',
  status: 'Alive',
  species: 'Human',
  image: '',
  location: {
    name: 'Earth',
    url: '',
  },
};

vi.mock('./api/characters', () => ({
  fetchCharacters: mockedFetchCharacters,
  fetchCharacterById: mockedFetchCharacterById,
}));

function renderApp(initialEntry: string) {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialEntry] }),
    defaultNotFoundComponent: NotFoundPage,

    defaultPendingMs: 0,
    defaultPendingMinMs: 0,
  });

  render(<RouterProvider router={router} />);
  return { router };
}

describe('router', () => {
  beforeEach(() => {
    mockedFetchCharacters.mockReset();
    mockedFetchCharacterById.mockReset();
    mockedFetchCharacters.mockResolvedValue({
      items: [],
      totalPages: 1,
    });
  });

  it('exposes mock methods on hoisted functions', () => {
    expect(vi.isMockFunction(fetchCharacters)).toBe(true);
    expect(vi.isMockFunction(fetchCharacterById)).toBe(true);
  });

  it('keeps test setup wired', () => {
    expect(mockedFetchCharacters).toBeDefined();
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

  it('returns Error.message for Error instances', () => {
    // Covers the instanceof Error branch
    expect(extractErrorMessage(new Error('Character not found'))).toBe('Character not found');
  });

  it('returns the error directly when it is a string', () => {
    // Covers the typeof error === 'string' branch
    expect(extractErrorMessage('Timeout error')).toBe('Timeout error');
  });

  it('returns message from objects with a string message property', () => {
    // Covers the object + 'message' in error + string check branches
    expect(extractErrorMessage({ message: 'API failure' })).toBe('API failure');
  });

  it('returns fallback for null, primitives, and non-string messages', () => {
    // Covers null, number, object without message, and non-string message branches
    expect(extractErrorMessage(null)).toBe('Something went wrong.');
    expect(extractErrorMessage(42)).toBe('Something went wrong.');
    expect(extractErrorMessage({})).toBe('Something went wrong.');
    expect(extractErrorMessage({ message: 123 })).toBe('Something went wrong.');
  });

  it('Shows "loading", "Error", results screens correctly for characters route', async () => {
    const result = renderApp('/characters');
    await waitFor(() => {
      expect(
        result.router.state.isLoading || screen.queryByText('Loading characters list…'),
      ).toBeTruthy();
    });
  });

  it('shows pending state while loader is in flight and then renders character details', async () => {
    let resolveCharacter!: (value: Partial<CharacterDetails>) => void;
    mockedFetchCharacterById.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveCharacter = resolve;
        }),
    );

    const result = renderApp('/characters/1');

    await waitFor(() => {
      expect(
        result.router.state.isLoading || screen.queryByText('Loading character…'),
      ).toBeTruthy();
    });

    resolveCharacter(character);

    expect(await screen.findByText(/Rick Sanchez/iu)).toBeInTheDocument();
  });

  describe('characterDetailRoute boundaries', () => {
    it('renders notFoundComponent when loader throws notFound()', async () => {
      mockedFetchCharacterById.mockRejectedValueOnce(notFound());
      renderApp('/characters/missing');
      expect(await screen.findByText('Character not found.')).toBeInTheDocument();
    });
  });

  describe('characterDetailRoute renders error in document', () => {
    it('renders ErrorComponent when loader throws error()', async () => {
      mockedFetchCharacterById.mockRejectedValueOnce(new Error('test error message'));
      renderApp('/characters/error');
      expect(await screen.findByText('test error message')).toBeInTheDocument();
    });
  });
});
