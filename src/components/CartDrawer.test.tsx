// src/components/CartDrawer.test.tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useShopStore } from '../store/shopStore';
import type { Product } from '../types/shop';
import { CartDrawer } from './CartDrawer';

const sampleProduct: Product = {
  id: 3,
  title: 'Daily Stand-up Prompt Cards',
  price: 7.5,
  description: '8 swappable daily stand-up scenario cards.',
  category: 'scrum ceremonies',
  image: '/images/standup.png',
  rating: { rate: 4.6, count: 88 },
  format: 'pdf-a4',
};

describe('CartDrawer', () => {
  beforeEach(() => {
    useShopStore.setState({
      products: [sampleProduct],
      cart: [{ product: sampleProduct, quantity: 1 }],
    });
  });

  it('updates quantity, removes item, and clears cart', () => {
    render(<CartDrawer />);

    fireEvent.click(screen.getByRole('button', { name: /increase quantity/iu }));
    expect(screen.getByTestId('cart-qty-3')).toHaveTextContent('2');

    fireEvent.click(screen.getByRole('button', { name: /decrease quantity/iu }));
    expect(screen.getByTestId('cart-qty-3')).toHaveTextContent('1');

    fireEvent.click(screen.getByRole('button', { name: /remove/iu }));
    expect(useShopStore.getState().cart).toHaveLength(0);
  });
});
