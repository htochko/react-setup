// src/components/cartBadge.test.tsx
import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useShopStore } from '../store/shopStore';
import { CartBadge } from './CartBadge';

describe('CartBadge', () => {
  beforeEach(() => {
    useShopStore.setState({ cart: [] });
  });

  it('renders item count and total synchronously', () => {
    render(<CartBadge />);
    const badge = screen.getByTestId('cart-badge');

    expect(badge).toBeInTheDocument();
    expect(within(badge).getByText(/items/iu)).toBeInTheDocument();
    expect(within(badge).getByText(/total/iu)).toBeInTheDocument();
  });
});
