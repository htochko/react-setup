// e2e/theme-toggle.spec.ts
import { expect, test } from '@playwright/test';

test.describe('Theme switching', () => {
  test('toggles light/dark theme and persists selection across reload', async ({ page }) => {
    await page.goto('/');

    const html = page.locator('html');
    const toggleButton = page.getByRole('button', {
      name: /dark mode|light mode/iu,
    });

    await expect(toggleButton).toBeVisible();
    const initialTheme = await html.getAttribute('data-theme');
    const nextTheme = initialTheme === 'dark' ? 'light' : 'dark';

    await toggleButton.click();
    await expect(html).toHaveAttribute('data-theme', nextTheme);

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', nextTheme);
  });
});
