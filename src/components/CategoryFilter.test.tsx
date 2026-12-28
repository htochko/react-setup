// src/components/CategoryFilter.test.tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CategoryFilter } from './CategoryFilter';
import { useShopStore } from '../store/shopStore';
import type { Product } from '../types/shop';

const products: readonly Product[] = [
  {
    id: 1,
    title: 'Scrum Planning Poker Deck',
    price: 12,
    description: 'Estimation cards',
    category: 'scrum ceremonies',
    image: '/images/poker.png',
    rating: { rate: 4.8, count: 142 },
  },
];

beforeEach((): void => {
  useShopStore.setState({ products, cart: [] });
});

describe('CategoryFilter', (): void => {
  it('triggers selection callbacks and marks active category', (): void => {
    const onSelect = vi.fn();
    render(<CategoryFilter selectedCategory="scrum ceremonies" onSelect={onSelect} />);

    const facetButton = screen.getByRole('button', {
      name: /scrum ceremonies/iu,
    });
    expect(facetButton).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    expect(onSelect).toHaveBeenCalledWith('all');

    fireEvent.click(facetButton);
    expect(onSelect).toHaveBeenCalledWith('scrum ceremonies');
  });
});
