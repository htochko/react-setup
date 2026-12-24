// src/pages/character/CharacterPage.test.tsx
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CharacterPage } from './CharacterPage';

function renderCharacterDetail() {
  const rootRoute = createRootRoute({ component: Outlet });

  const charactersRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/characters',
    component: () => (
      <div>
        <h1>Characters List</h1>
        <Outlet />
      </div>
    ),
  });

  const characterDetailRoute = createRoute({
    getParentRoute: () => charactersRoute,
    path: '$characterId',
    loader: () => ({
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      gender: 'Male',
      image: 'https://example.com/rick.png',
      location: { name: 'Earth' },
    }),
    component: function CharacterDetailView() {
      const { characterId } = characterDetailRoute.useParams();
      return <CharacterPage characterId={characterId} />;
    },
  });

  const router = createRouter({
    routeTree: rootRoute.addChildren([charactersRoute.addChildren([characterDetailRoute])]),
    history: createMemoryHistory({ initialEntries: ['/characters/1'] }),
  });

  render(<RouterProvider router={router} />);
  return { router };
}

describe('CharacterPage', () => {
  it('closes the character detail view when clicking Close', async () => {
    const user = userEvent.setup();
    const { router } = renderCharacterDetail();

    expect(await screen.findByRole('heading', { name: /rick sanchez/iu })).toBeInTheDocument();

    // Match button or Link depending on how Close is rendered
    const closeControl =
      screen.queryByRole('button', { name: /close/iu }) ??
      screen.getByRole('link', { name: /close/iu });

    await user.click(closeControl);

    expect(router.state.location.pathname).toBe('/characters');
    expect(screen.queryByRole('heading', { name: /rick sanchez/iu })).not.toBeInTheDocument();
  });
});
