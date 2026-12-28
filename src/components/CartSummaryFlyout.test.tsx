// src/components/CartSummaryFlyout.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CartUiProvider } from '../context/CartUiContext';
import { CartSummaryFlyout } from './CartSummaryFlyout';

describe('CartSummaryFlyout', () => {
  it('opens and closes the native dialog via toggle and close buttons', async () => {
    const user = userEvent.setup();

    render(
      <CartUiProvider>
        <CartSummaryFlyout />
      </CartUiProvider>,
    );

    const toggleButton = screen.getByRole('button', { name: /open cart/iu });
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('dialog', { name: /cart flyout/iu })).toBeVisible();

    await user.click(screen.getByRole('button', { name: /close/iu }));
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog', { name: /cart flyout/iu })).not.toBeInTheDocument();
  });
});
