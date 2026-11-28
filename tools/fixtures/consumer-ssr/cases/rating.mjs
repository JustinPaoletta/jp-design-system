import { expect } from '@playwright/test';

export async function check(page) {
  const scope = page.locator('jp-ssr-rating');
  const ballpark = scope.getByRole('radiogroup', {
    name: 'Ballpark experience',
  });
  const batting = scope.getByRole('radiogroup', { name: 'Batting practice' });
  const clear = scope.getByRole('button', { name: 'Clear rating' });
  const first = ballpark.getByRole('radio', { name: '1 star', exact: true });
  const selected = ballpark.getByRole('radio', { name: '3 stars' });
  const form = scope.locator('form');
  const scores = () =>
    form.evaluate((element) => Object.fromEntries(new FormData(element)));

  await expect(ballpark).toHaveAccessibleDescription(
    'Select a score for your visit.',
  );
  await expect(selected).toBeChecked();
  await expect(
    batting.getByRole('radio', { name: '1 star', exact: true }),
  ).toBeChecked();
  expect(await scores()).toEqual({ ballpark: '3', batting: '1' });

  await selected.focus();
  await page.keyboard.press('Tab');
  await expect(clear).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(selected).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(ballpark.getByRole('radio', { name: '4 stars' })).toBeChecked();
  expect(await scores()).toEqual({ ballpark: '4', batting: '1' });

  await page.keyboard.press('Tab');
  await expect(clear).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(first).toBeFocused();
  await expect(first).not.toBeChecked();
  await expect(clear).toBeDisabled();
  expect(await scores()).toEqual({ batting: '1' });
  await page.keyboard.press('Space');
  await expect(first).toBeChecked();
  expect(await scores()).toEqual({ ballpark: '1', batting: '1' });

  await batting.getByRole('radio', { name: '1 star', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  const last = batting.getByRole('radio', { name: '5 stars' });
  await expect(last).toBeChecked();
  await expect(last).toBeFocused();
  expect(await scores()).toEqual({ ballpark: '1', batting: '5' });

  const display = scope.getByRole('img', {
    name: 'Fan rating, 3.5 out of 5 stars',
  });
  const fraction = display.locator('.star').nth(3);
  const [outline, fill] = await Promise.all([
    fraction.boundingBox(),
    fraction.locator('.fill').boundingBox(),
  ]);
  expect(outline).not.toBeNull();
  expect(fill).not.toBeNull();
  expect(fill.width).toBeCloseTo(outline.width / 2, 1);
  expect(fill.x + fill.width).toBeCloseTo(outline.x + outline.width, 1);

  await page
    .locator('html')
    .evaluate((html) => html.setAttribute('data-jp-density', 'compact'));
  try {
    const touchArea = await first.boundingBox();
    expect(touchArea?.width).toBeGreaterThanOrEqual(24);
    expect(touchArea?.height).toBeGreaterThanOrEqual(24);

    if (page.context().browser()?.browserType().name() === 'chromium') {
      await page.emulateMedia({ forcedColors: 'active' });
      expect(
        await page.evaluate(
          () => matchMedia('(forced-colors: active)').matches,
        ),
      ).toBe(true);
      const filled = batting.locator('.option.filled svg').first();
      await expect(filled).not.toHaveCSS('fill', 'none');
      await expect(
        ballpark.locator('.option:not(.filled) svg').first(),
      ).toHaveCSS('fill', 'none');
      await expect(last.locator('..')).toHaveCSS('outline-style', 'solid');
      await expect(last.locator('..')).toHaveCSS('outline-width', '2px');
    }
  } finally {
    await page.emulateMedia({ forcedColors: null });
    await page
      .locator('html')
      .evaluate((html) => html.removeAttribute('data-jp-density'));
  }
}
