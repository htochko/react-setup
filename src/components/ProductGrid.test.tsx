// src/components/ProductGrid.test.tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useShopStore } from '../store/shopStore';
import type { Product } from '../types/shop';
import { ProductGrid } from './ProductGrid';

const sampleProducts: readonly Product[] = [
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

describe('ProductGrid', () => {
  it('shows message if no products', async () => {
    render(<ProductGrid products={[]} selectedCategory="product backlog" onAddToCart={vi.fn()} />);

    const message = await screen.findByText(/no products found in this category/iu);
    expect(message).toBeInTheDocument();
  });

  it('filters products by selected category and adds item to cart', () => {
    useShopStore.setState({ products: sampleProducts, cart: [] });
    const onAddToCart = vi.fn((product: Product) => {
      useShopStore.getState().addToCart(product);
    });

    render(
      <ProductGrid
        products={sampleProducts}
        selectedCategory="product backlog"
        onAddToCart={onAddToCart}
      />,
    );

    expect(screen.getByText('Sprint Backlog Cards')).toBeInTheDocument();
    expect(screen.queryByText('Retrospective Deck')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /add to cart/iu }));

    expect(onAddToCart).toHaveBeenCalledWith(sampleProducts[0]);
    expect(useShopStore.getState().cart).toEqual([{ product: sampleProducts[0], quantity: 1 }]);
  });
});
