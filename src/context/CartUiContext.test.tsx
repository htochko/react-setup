// src/context/CartUiContext.test.tsx
import { act, renderHook } from '@testing-library/react';
import type { JSX, ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { CartUiProvider, useCartUi } from './CartUiContext';

function wrapper({ children }: { children: ReactNode }): JSX.Element {
  return <CartUiProvider>{children}</CartUiProvider>;
}

describe('CartUiContext', () => {
  it('throws when useCartUi is called outside CartUiProvider', () => {
    expect(() => renderHook(() => useCartUi())).toThrow(
      'useCartUi must be used within CartUiProvider',
    );
  });

  it('opens, closes and toggles cart state', () => {
    const { result } = renderHook(() => useCartUi(), { wrapper });
    expect(result.current.isCartOpen).toBe(false);

    act(() => {
      result.current.openCart();
    });
    expect(result.current.isCartOpen).toBe(true);

    act(() => {
      result.current.closeCart();
    });
    expect(result.current.isCartOpen).toBe(false);

    act(() => {
      result.current.toggleCart();
    });
    expect(result.current.isCartOpen).toBe(true);
  });
});
