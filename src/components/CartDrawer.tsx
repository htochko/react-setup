// src/components/CartDrawer.tsx
import type { JSX } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { selectCartTotal, selectCart } from '../store/shopSelectors';
import { useShopStore } from '../store/shopStore';
import type { CartItem } from '../types/shop';

export function CartDrawer(): JSX.Element {
  const items: readonly CartItem[] = useShopStore(useShallow(selectCart));
  const total: number = useShopStore(selectCartTotal);
  const updateQuantity = useShopStore((state) => state.updateQuantity);
  const removeFromCart = useShopStore((state) => state.removeFromCart);
  const clearCart = useShopStore((state) => state.clearCart);

  if (items.length === 0) {
    return <aside aria-label="Shopping cart">Cart is empty.</aside>;
  }

  return (
    <aside aria-label="Shopping cart">
      <ul>
        {items.map(({ product, quantity }: CartItem): JSX.Element => (
          <li key={product.id}>
            <span>{product.title}</span>
            <button
              type="button"
              aria-label={`Decrease quantity of ${product.title}`}
              onClick={(): void => updateQuantity(product.id, quantity - 1)}
            >
              -
            </button>
            <span data-testid={`cart-qty-${product.id}`}>{quantity}</span>
            <button
              type="button"
              aria-label={`Increase quantity of ${product.title}`}
              onClick={(): void => updateQuantity(product.id, quantity + 1)}
            >
              +
            </button>
            <button type="button" onClick={(): void => removeFromCart(product.id)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div>Total: €{total.toFixed(2)}</div>
      <button type="button" onClick={clearCart}>
        Clear cart
      </button>
    </aside>
  );
}
