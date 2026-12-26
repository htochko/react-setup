// src/store/shopSelectors.ts
import type { CartItem, Product } from '../types/shop';
import type { ShopState } from './shopStore';

export const selectProducts = (state: ShopState): readonly Product[] => state.products;

export const selectCart = (state: ShopState): readonly CartItem[] => state.cart;

export const selectCartCount = (state: ShopState): number =>
  state.cart.reduce((total: number, item: CartItem): number => total + item.quantity, 0);

export const selectCartTotal = (state: ShopState): number =>
  state.cart.reduce(
    (total: number, item: CartItem): number => total + item.product.price * item.quantity,
    0,
  );
