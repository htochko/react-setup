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
import { fetchCharacters, fetchCharacterById } from './api/characers';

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

//(layout) + 404
const rootRoute = createRootRoute({
  component: () => (
    <>
      <header>
        <nav>
          <Link
            to="/characters"
            search={{ page: Number(new URLSearchParams(globalThis.location.search).get('page')) }}
          >
            Characters
          </Link>
          <Link to="/about">About</Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  ),
  notFoundComponent: () => <div>404 — Page not found</div>,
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
  loader: async () =>
    await fetchCharacters({
      page: Number(new URLSearchParams(globalThis.location.search).get('page')),
    }),
  loaderDeps: ({ search }) => ({
    page: search.page,
    search: search.search,
  }),
  path: '/characters',
  validateSearch: validateCharactersSearch,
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
});

// Get router tree
const routeTree = rootRoute.addChildren([
  indexRoute,
  aboutRoute,
  charactersRoute.addChildren([characterDetailRoute]),
]);

// use basepath
const basepath = import.meta.env.BASE_URL.replace(/\/$/u, '') || '/';

export const router = createRouter({
  routeTree,
  basepath,
});

// resister router type for <Link to="...">
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
