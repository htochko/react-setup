import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NotFoundPage } from './NotFoundPage';

describe('NotFoundPage', () => {
  it('renders a clear 404 message and a link back to the app', async () => {
    const rootRoute = createRootRoute({
      component: NotFoundPage,
    });
    const charactersRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: '/characters',
      component: () => <div>Characters</div>,
    });
    const router = createRouter({
      routeTree: rootRoute.addChildren([charactersRoute]),
      history: createMemoryHistory({ initialEntries: ['/unknown'] }),
    });

    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: /404/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to characters/iu })).toHaveAttribute(
      'href',
      '/characters?page=1',
    );
  });
});
