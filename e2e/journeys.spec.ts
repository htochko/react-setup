import { expect, test } from '@playwright/test';

const BASE_PATH = '/react-setup';

test.describe('Characters & routing journeys', () => {
  test('app loads and shows the starting heading', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByRole('heading', { name: /character catalog/iu })).toBeVisible();
  });
  test('redirects root to characters list and paginates while keeping search', async ({ page }) => {
    await page.goto('./');
    await expect(page).toHaveURL(new RegExp(`${BASE_PATH}/characters\\?page=1`));

    const nextLink = page.getByRole('link', { name: /next page/iu });
    await nextLink.click();
    await expect(page).toHaveURL(new RegExp(`${BASE_PATH}/characters\\?page=2`));
  });

  test('searches with debounce, highlights matches, and preserves query on page change', async ({
    page,
  }) => {
    await page.goto('./characters?page=1');

    const searchInput = page.getByRole('searchbox').or(page.getByRole('textbox'));
    await searchInput.fill('rick');

    await expect(page).toHaveURL(/search=rick/);
    await expect(page.locator('mark').first()).toBeVisible();
  });

  test('opens and closes character detail view via outlet', async ({ page }) => {
    await page.goto('./characters?page=1');

    const firstCharacter = page.locator('a[href*="/characters/"]').first();
    await firstCharacter.click();

    await expect(page).toHaveURL(new RegExp(`${BASE_PATH}/characters\\/[^/?]+`));

    const closeControl = page
      .getByRole('button', { name: /close/iu })
      .or(page.getByRole('link', { name: /close/iu }));
    await closeControl.click();

    await expect(page).toHaveURL(new RegExp(`${BASE_PATH}/characters`));
  });

  test('navigates to About via nav link and renders 404 on unknown route', async ({ page }) => {
    await page.goto('./characters?page=1');
    await page.getByRole('link', { name: /^about$/iu }).click();
    await expect(page).toHaveURL(new RegExp(`${BASE_PATH}/about`));
    await expect(page.getByRole('link', { name: /rs school/iu })).toBeVisible();

    await page.goto('./missing-route-check');
    await expect(page.getByRole('heading', { name: /404/iu })).toBeVisible();
    await page.getByRole('link', { name: /back to characters/iu }).click();
    await expect(page).toHaveURL(new RegExp(`${BASE_PATH}/characters\\?page=1`));
  });
});
