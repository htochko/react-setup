// src/context/CartUiContext.tsx
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type JSX,
  type ReactNode,
} from 'react';

interface CartUiContextValue {
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
}

const CartUiContext = createContext<CartUiContextValue | null>(null);

export function CartUiProvider({ children }: { children: ReactNode }): JSX.Element {
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // Keep action identities stable across renders
  const openCart = useCallback((): void => setIsCartOpen(true), []);
  const closeCart = useCallback((): void => setIsCartOpen(false), []);
  const toggleCart = useCallback((): void => {
    setIsCartOpen((prev: boolean): boolean => !prev);
  }, []);

  const value = useMemo<CartUiContextValue>(
    () => ({ isCartOpen, openCart, closeCart, toggleCart }),
    [isCartOpen, openCart, closeCart, toggleCart],
  );

  return <CartUiContext.Provider value={value}>{children}</CartUiContext.Provider>;
}

export function useCartUi(): CartUiContextValue {
  const ctx = useContext(CartUiContext);
  if (!ctx) {
    throw new Error('useCartUi must be used within CartUiProvider');
  }
  return ctx;
}
