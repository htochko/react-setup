// src/App.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('renders navigation links', async () => {
    render(<App />);

    // Router renders asynchronously, so wait with findByRole
    expect(await screen.findByRole('link', { name: /characters/i })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /about/i })).toBeInTheDocument();
  });
});
