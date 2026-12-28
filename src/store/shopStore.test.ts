// src/store/shopStore.branches.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { selectCartCount, selectCartTotal } from './shopSelectors';
import { useShopStore, CART_STORAGE_KEY } from './shopStore';
import type { Product } from '../types/shop';

const pokerDeck: Product = {
  id: 1,
  title: 'Scrum Planning Poker Deck',
  price: 12,
  description: 'Estimation cards',
  category: 'scrum ceremonies',
  image: '/images/poker.png',
  rating: { rate: 4.8, count: 142 },
};

const retroDeck: Product = {
  id: 2,
  title: 'Retrospective Question Cards',
  price: 10,
  description: 'Retro prompts',
  category: 'scrum ceremonies',
  image: '/images/retro.png',
  rating: { rate: 4.5, count: 90 },
};

beforeEach((): void => {
  localStorage.clear();
  useShopStore.setState({ products: [pokerDeck, retroDeck], cart: [] });
});

describe('shopStore cart mutations', (): void => {
  it('increments quantity when adding an existing product', (): void => {
    const { addToCart } = useShopStore.getState();
    addToCart(pokerDeck);
    addToCart(pokerDeck);

    const state = useShopStore.getState();
    expect(selectCartCount(state)).toBe(2);
    expect(selectCartTotal(state)).toBe(24);
  });

  it('updates quantity and removes item when quantity is zero or less', (): void => {
    const { addToCart, updateQuantity } = useShopStore.getState();
    addToCart(pokerDeck);
    addToCart(retroDeck);

    updateQuantity(pokerDeck.id, 3);
    expect(useShopStore.getState().cart[0]?.quantity).toBe(3);

    updateQuantity(pokerDeck.id, 0);
    expect(useShopStore.getState().cart).toHaveLength(1);
    expect(useShopStore.getState().cart[0]?.product.id).toBe(retroDeck.id);
  });

  it('removes a specific item and clears the cart', (): void => {
    const { addToCart, removeFromCart, clearCart } = useShopStore.getState();
    addToCart(pokerDeck);
    addToCart(retroDeck);

    removeFromCart(pokerDeck.id);
    expect(useShopStore.getState().cart).toHaveLength(1);

    clearCart();
    expect(useShopStore.getState().cart).toEqual([]);
  });
});

describe('shopStore resilience to corrupted data', () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllGlobals();
    window.localStorage.clear();
  });

  it('does not crash when localStorage cart contains invalid JSON', () => {
    window.localStorage.setItem(CART_STORAGE_KEY, '{broken-json');

    expect(useShopStore.getState().cart).toEqual([]);
  });

  it('falls back to empty cart when persisted JSON is truncated', () => {
    const validCart = JSON.stringify([{ id: 1, title: 'Deck', price: 12, qty: 1 }]);
    const corruptedCart = validCart.slice(0, 3);

    window.localStorage.setItem('mini-shop-cart', corruptedCart);
    vi.resetModules();
    expect(useShopStore.getState().cart).toEqual([]);
  });
});
