import { expect, test } from '@playwright/test';

test.describe('assistant system', () => {
  test('renders shell and opens assistant from context trigger', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/assistant');

    const shell = page.locator('jp-app-shell');
    await expect(shell).toBeVisible();
    await expect(page.locator('h1')).toContainText('Discovery Day companion');

    await page.getByRole('button', { name: 'Ask about your visit' }).click();
    const panel = page.getByRole('complementary', {
      name: 'Discovery Day companion',
    });
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('Discovery Day');
    await expect(panel).toContainText(
      'October 19, 2026 at Riverbend Science Museum.',
    );

    await panel.locator('textarea').focus();
    await page.keyboard.press('Escape');
    await expect(
      page.locator('jp-assistant-panel .jp-assistant-panel__surface'),
    ).toHaveAttribute('aria-hidden', 'true');
  });

  test('answers the person question advertised by the context trigger', async ({
    page,
  }) => {
    await page.goto('/assistant');
    await page.getByRole('button', { name: 'Ask about Maya Chen' }).click();
    const panel = page.getByRole('complementary', {
      name: 'Discovery Day companion',
    });
    const composer = panel.getByRole('textbox', {
      name: 'Message the assistant',
    });
    await composer.fill('Who is Maya Chen?');
    await composer.press('Enter');
    await expect(panel).toContainText(
      'Maya Chen leads Discovery Day programs in the Planetarium',
    );
    await expect(panel).toContainText('Saturn and its rings at 10:30 a.m.');
  });

  test('seeds tone demo messages in the assistant panel', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/assistant');

    await page.getByRole('button', { name: 'Load visit summary' }).click();
    const panel = page.getByRole('complementary', {
      name: 'Discovery Day companion',
    });
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('Discovery Day recorded 784 check-ins');
    await expect(panel).toContainText('ran nine programs');
  });
});
