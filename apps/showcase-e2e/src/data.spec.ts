import { expect, test } from '@playwright/test';

test.describe('data display', () => {
  test('renders shell, table, and status badges', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/data');

    const shell = page.locator('jp-app-shell');
    const table = page.locator('jp-table');
    const badge = page.locator('jp-table jp-badge').first();

    await expect(shell).toBeVisible();
    await expect(page.locator('h1')).toContainText('program schedule');
    await expect(table).toBeVisible();
    await expect(page.locator('.schedule-page')).toHaveCSS(
      'max-inline-size',
      '960px',
    );
    await expect(page.locator('.schedule-page__detail').first()).toHaveCSS(
      'display',
      'block',
    );
    await expect(page.locator('caption')).toContainText('Riverbend schedule');
    await expect(badge).toBeVisible();
    await expect(badge).toContainText('Scheduled');
  });

  test('filters availability and keeps the embedded table readable on a phone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/data');
    const table = page.getByRole('table', { name: 'Riverbend schedule' });
    await expect(table.getByRole('row')).toHaveCount(5);
    await expect(page.locator('.schedule-page')).toHaveCSS(
      'padding-inline-start',
      /^(?!0px$).+px$/,
    );
    await page
      .getByRole('button', { name: 'Show scheduled staff', exact: true })
      .click();
    await expect(table.getByRole('row')).toHaveCount(4);
    await expect(table.getByRole('cell', { name: /Maya Chen/ })).toBeVisible();
    await expect(table.getByRole('cell', { name: /Theo Price/ })).toHaveCount(
      0,
    );
    await expect(page.getByRole('status')).toHaveText('Scheduled educators');
    await page.getByRole('button', { name: 'Show all educators' }).click();
    await expect(
      table.getByRole('cell', { name: /Samira Reed/ }),
    ).toBeVisible();
    await expect(
      page.getByRole('region', { name: 'Riverbend schedule' }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);

    await page.setViewportSize({ width: 320, height: 844 });
    const roleLines = await page
      .locator('.schedule-page__detail', { hasText: 'Coordinator' })
      .evaluate((detail) => {
        const text = detail.firstChild;
        if (!text) return 0;
        const start = text.textContent?.indexOf('Coordinator') ?? -1;
        if (start < 0) return 0;
        const word = document.createRange();
        word.setStart(text, start);
        word.setEnd(text, start + 'Coordinator'.length);
        return word.getClientRects().length;
      });
    expect(roleLines, 'Keep a role name on one line at 320px').toBe(1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
});
