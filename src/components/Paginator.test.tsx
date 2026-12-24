// src/components/Paginator.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { describe, expect, it } from 'vitest';
import { Paginator } from './Paginator';

function renderWithRouter(initialEntry = '/characters?page=1&search=rick') {
  const rootRoute = createRootRoute();
  const charactersRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/characters',
    validateSearch: (raw: Record<string, unknown>) => ({
      page: Number(raw.page) || 1,
      search: typeof raw.search === 'string' ? raw.search : undefined,
    }),
    component: () => <Paginator currentPage={1} totalPages={5} />,
  });

  const router = createRouter({
    routeTree: rootRoute.addChildren([charactersRoute]),
    history: createMemoryHistory({ initialEntries: [initialEntry] }),
  });

  render(<RouterProvider router={router} />);
  return { router };
}

describe('Paginator (RTL)', () => {
  it('updates page in URL while keeping search param', async () => {
    const user = userEvent.setup();
    const { router } = renderWithRouter('/characters?page=1&search=rick');

    await user.click(await screen.findByRole('link', { name: '2' }));

    expect(router.state.location.pathname).toBe('/characters');
    expect(router.state.location.search).toEqual({ page: 2, search: 'rick' });
  });
});
