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

//(layout) + 404
const rootRoute = createRootRoute({
  component: () => (
    <>
      <header>
        <nav>
          <Link to="/characters">Characters</Link>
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
    throw redirect({ to: '/characters' });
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
  path: '/characters',
  component: () => <CharactersPage />,
});

function CharacterDetailRouteView() {
  const { characterId } = characterDetailRoute.useParams();
  return <CharacterPage characterId={characterId} />;
}

// /characters/$characterId (nested detail view inside Outlet)
const characterDetailRoute = createRoute({
  getParentRoute: () => charactersRoute,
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
