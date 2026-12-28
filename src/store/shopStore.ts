// src/store/shopStore.ts
import { create } from 'zustand';
import productsData from '../data/products.json';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { StateCreator, StoreMutatorIdentifier } from 'zustand';
import type { CartItem, Product } from '../types/shop';

export interface ShopState {
  products: readonly Product[];
  cart: readonly CartItem[];
  setProducts: (products: readonly Product[]) => void;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
}

function loadInitialProducts(): readonly Product[] {
  try {
    if (!Array.isArray(productsData)) {
      return [];
    }
    return productsData as readonly Product[];
  } catch {
    return [];
  }
}

const initialProducts: readonly Product[] = loadInitialProducts();

type PersistedShopState = Pick<ShopState, 'cart'>;

type ShopPersist = [['zustand/persist', PersistedShopState]];

export const CART_STORAGE_KEY: string = 'agile_mini_shop_cart_v1';

// Keep cart mutations immutable so Zustand subscribers stay predictable
const createShopState: StateCreator<
  ShopState,
  [],
  StoreMutatorIdentifier extends never ? never : ShopPersist,
  ShopState
> = persist(
  (set): ShopState => ({
    products: initialProducts,
    cart: [],
    setProducts: (products: readonly Product[]): void => {
      set({ products });
    },
    addToCart: (product: Product): void => {
      set((state: ShopState): Partial<ShopState> => {
        const existing: CartItem | undefined = state.cart.find(
          (item: CartItem): boolean => item.product.id === product.id,
        );
        if (existing) {
          return {
            cart: state.cart.map((item: CartItem): CartItem =>
              item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
            ),
          };
        }
        return { cart: [...state.cart, { product, quantity: 1 }] };
      });
    },
    removeFromCart: (productId: number): void => {
      set((state: ShopState): Partial<ShopState> => ({
        cart: state.cart.filter((item: CartItem): boolean => item.product.id !== productId),
      }));
    },
    updateQuantity: (productId: number, quantity: number): void => {
      set((state: ShopState): Partial<ShopState> => {
        if (quantity <= 0) {
          return {
            cart: state.cart.filter((item: CartItem): boolean => item.product.id !== productId),
          };
        }
        return {
          cart: state.cart.map((item: CartItem): CartItem =>
            item.product.id === productId ? { ...item, quantity } : item,
          ),
        };
      });
    },
    clearCart: (): void => {
      set({ cart: [] });
    },
  }),
  {
    name: CART_STORAGE_KEY,
    storage: createJSONStorage((): Storage => localStorage),
    partialize: (state: ShopState): PersistedShopState => ({ cart: state.cart }),
  },
);

export const useShopStore = create<ShopState>()(createShopState);
