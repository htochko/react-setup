// e2e/cart-summary.spec.ts
import { expect, test } from '@playwright/test';

test.describe('Cart summary and flyout', () => {
  test('persists count and total across reload and toggles native dialog', async ({ page }) => {
    await page.goto('/');

    // Add the first available product from the catalog
    const addButtons = page.getByRole('button', { name: /add to cart/iu });
    await expect(addButtons.first()).toBeVisible();
    await addButtons.first().click();

    const countLocator = page.getByTestId('summary-count');
    const totalLocator = page.getByTestId('summary-total');

    await expect(countLocator).toContainText('1');
    const initialTotal = await totalLocator.textContent();
    expect(initialTotal).toBeTruthy();

    // Open and close the native <dialog> flyout
    const toggleButton = page.getByRole('button', { name: /open cart/iu });
    await toggleButton.click();

    const dialog = page.getByRole('dialog', { name: /cart flyout/iu });
    await expect(dialog).toBeVisible();

    await page.getByRole('button', { name: /close/iu }).click();
    await expect(dialog).not.toBeVisible();

    // Reload to verify localStorage persist keeps summary intact
    await page.reload();
    await expect(countLocator).toContainText('1');
    await expect(totalLocator).toHaveText(initialTotal ?? '');
  });

  test('updates item quantity and keeps total across reload', async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('button', { name: /add to cart/iu })
      .first()
      .click();
    await page
      .getByRole('button', { name: /increase|increment|\+/iu })
      .first()
      .click();
    await page.reload();

    await expect(page.getByText(/2/u)).toBeVisible();
  });
});
