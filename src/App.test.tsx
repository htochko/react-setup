// src/App.test.tsx
import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { useShopStore } from './store/shopStore';
import type { Product } from './types/shop';

const mockProducts: readonly Product[] = [
  {
    id: 1,
    title: 'Sprint Backlog Cards',
    price: 9,
    description: 'Cards for sprint planning.',
    category: 'product backlog',
    image: '/images/sprint-backlog.png',
    rating: { rate: 4.8, count: 40 },
    format: 'pdf-a4',
  },
  {
    id: 2,
    title: 'Retrospective Deck',
    price: 12,
    description: 'Retro prompts.',
    category: 'scrum ceremonies',
    image: '/images/retro.png',
    rating: { rate: 4.7, count: 31 },
    format: 'pdf-a4',
  },
];

describe('App', () => {
  beforeEach(() => {
    // Reset catalog and cart before each test so persisted state does not leak
    useShopStore.setState({ products: mockProducts, cart: [] });
  });

  it('adds a product to the cart via handleAddToCart and increments quantity on repeat clicks', () => {
    render(<App />);

    const firstCard = screen.getByTestId('product-card-1');
    const addButton = within(firstCard).getByRole('button', {
      name: /add to cart/iu,
    });

    fireEvent.click(addButton);
    expect(useShopStore.getState().cart).toEqual([{ product: mockProducts[0], quantity: 1 }]);

    fireEvent.click(addButton);
    expect(useShopStore.getState().cart).toEqual([{ product: mockProducts[0], quantity: 2 }]);

    const badge = screen.getByTestId('cart-badge');
    expect(within(badge).getByText(/2/u)).toBeInTheDocument();
  });

  it('keeps handleAddToCart stable across category filter changes', () => {
    const originalAddToCart = useShopStore.getState().addToCart;
    const spyAddToCart = vi.fn(originalAddToCart);
    useShopStore.setState({ addToCart: spyAddToCart });

    render(<App />);

    // Switch category filter and verify adding still dispatches to the store action
    fireEvent.click(screen.getByRole('button', { name: /scrum ceremonies/iu }));
    const secondCard = screen.getByTestId('product-card-2');
    fireEvent.click(within(secondCard).getByRole('button', { name: /add to cart/iu }));

    expect(spyAddToCart).toHaveBeenCalledTimes(1);
    expect(spyAddToCart).toHaveBeenCalledWith(mockProducts[1]);
  });
});
