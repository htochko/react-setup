// src/components/CartBadge.tsx
import type { JSX } from 'react';
import { selectCartCount, selectCartTotal } from '../store/shopSelectors';
import { useShopStore } from '../store/shopStore';

// Subscribe only to derived scalars so catalog cards do not re-render
export const CartBadge = (): JSX.Element => {
  const count: number = useShopStore(selectCartCount);
  const total: number = useShopStore(selectCartTotal);

  return (
    <div data-testid="cart-badge">
      <span>Items: {count}</span>
      <span>Total: €{total.toFixed(2)}</span>
    </div>
  );
};
