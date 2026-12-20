// src/App.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { router } from './router';

describe('App', () => {
  it('renders navigation links', async () => {
    render(<App />);

    // Router renders asynchronously, so wait with findByRole
    expect(await screen.findByRole('link', { name: /characters/iu })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /about/iu })).toBeInTheDocument();
  });
});

it('redirects from main path to /characters without showing an error screen', async () => {
  // Set initial URL to the app base path (/)
  window.history.pushState({}, '', import.meta.env.BASE_URL);

  render(<App />);

  // Wait for async router redirect and CharactersPage heading
  expect(await screen.findByRole('heading', { name: /character catalog/iu })).toBeInTheDocument();

  // Verify no 404 / error screen is rendered
  expect(screen.queryByText(/page not found/iu)).not.toBeInTheDocument();

  // Verify the router resolved to /characters
  expect(router.state.location.pathname).toMatch(/\/characters\/?$/u);
});
