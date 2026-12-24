// src/router.tsx
import {
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
  Link,
  Outlet,
} from '@tanstack/react-router';
import { AboutPage } from './pages/about/AboutPage';
import { CharacterPage } from './pages/character/CharacterPage';
import { CharactersPage } from './pages/characters/CharactersPage';
import { NotFoundPage } from './pages/not-found/NotFoundPage';
import { fetchCharacters, fetchCharacterById } from './api/characters';

export interface CharactersSearch {
  page: number;
  search?: string;
}

export function validateCharactersSearch(raw: Record<string, unknown>): CharactersSearch {
  // Reject booleans/objects/arrays before coercing to Number
  const rawPage =
    typeof raw.page === 'number' || typeof raw.page === 'string' ? Number(raw.page) : NaN;
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const trimmedSearch = typeof raw.search === 'string' ? raw.search.trim() : '';
  const search = trimmedSearch.length > 0 ? trimmedSearch : undefined;

  return { page, search };
}

export function extractErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof (error as { message: unknown }).message === 'string'
  ) {
    return (error as { message: string }).message;
  }
  return 'Something went wrong.';
}

//(layout) + 404
const rootRoute = createRootRoute({
  component: () => (
    <>
      <header>
        <nav>
          <Link
            to="/characters"
            activeOptions={{ exact: false, includeSearch: false }}
            activeProps={{ className: 'nav-link--active' }}
            // Avoid reading globalThis.location.search directly during render; Number(null) is 0
            search={(prev) => ({
              page: (prev as { page?: number }).page ?? 1,
            })}
          >
            Characters
          </Link>
          <Link to="/about" activeProps={{ className: 'nav-link--active' }}>
            About
          </Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  ),
  notFoundComponent: NotFoundPage,
});

// Redirect root path '/' to the canonical '/characters' route
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/characters', search: { page: 1 } });
  },
});

//  /about
const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about',
  component: () => <AboutPage />,
});

//  /characters (list + Outlet will be used for details)
const charactersRoute = createRoute({
  getParentRoute: () => rootRoute,
  loaderDeps: ({ search }) => ({
    page: search.page,
    search: search.search?.trim() || '',
  }),
  loader: async ({ deps, abortController }) =>
    await fetchCharacters({ page: deps.page, search: deps.search, signal: abortController.signal }),
  path: '/characters',
  validateSearch: validateCharactersSearch,
  pendingComponent: () => <p>Loading characters list…</p>,
  component: () => <CharactersPage />,
});

function CharacterDetailRouteView() {
  const { characterId } = characterDetailRoute.useParams();
  return <CharacterPage characterId={characterId} />;
}

// /characters/$characterId (nested detail view inside Outlet)
const characterDetailRoute = createRoute({
  getParentRoute: () => charactersRoute,
  loader: async ({ params }) => {
    return await fetchCharacterById(params.characterId);
  },
  path: '$characterId',
  component: CharacterDetailRouteView,
  pendingComponent: () => <p>Loading character…</p>,
  notFoundComponent: () => <p>Character not found.</p>,
  errorComponent: ({ error }) => <p role="alert">{extractErrorMessage(error)}</p>,
});

// Get router tree
export const routeTree = rootRoute.addChildren([
  indexRoute,
  aboutRoute,
  charactersRoute.addChildren([characterDetailRoute]),
]);

// use basepath
const basepath = import.meta.env.BASE_URL.replace(/\/$/u, '') || '/';

export const router = createRouter({
  routeTree,
  basepath,
  defaultNotFoundComponent: NotFoundPage,
});

// resister router type for <Link to="...">
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
