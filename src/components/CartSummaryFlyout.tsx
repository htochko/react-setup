// src/components/CartSummaryFlyout.tsx
import { useEffect, useRef, type JSX } from 'react';
import { useCartUi } from '../context/CartUiContext';
import { CartDrawer } from './CartDrawer';
import { CartBadge } from './CartBadge';

export function CartSummaryFlyout(): JSX.Element {
  const { isCartOpen, toggleCart, closeCart } = useCartUi();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (isCartOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isCartOpen && dialog.open) {
      dialog.close();
    }
  }, [isCartOpen]);

  return (
    <aside aria-label="Cart summary">
      <div data-testid="cart-summary-bar">
        <CartBadge />
        <button
          type="button"
          aria-expanded={isCartOpen}
          aria-controls="cart-flyout-panel"
          onClick={toggleCart}
        >
          {isCartOpen ? 'Hide cart' : 'Open cart'}
        </button>
      </div>
      <dialog ref={dialogRef} id="cart-flyout-panel" aria-label="Cart flyout" onCancel={closeCart}>
        <div>
          <button type="button" onClick={closeCart}>
            Close
          </button>
          <CartDrawer />
        </div>
      </dialog>
    </aside>
  );
}
