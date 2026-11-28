import assert from 'node:assert/strict';
import { expect } from '@playwright/test';

export async function check(page) {
  const fixture = page.locator('jp-ssr-toolbar');
  const toolbar = fixture.getByRole('toolbar', { name: 'Lineup editing' });
  const more = toolbar.getByRole('button', { name: 'More actions' });
  const menu = toolbar.getByRole('menu', { name: 'More actions' });
  const previous = fixture.getByRole('textbox', {
    name: 'Previous roster search',
  });
  const next = fixture.getByRole('textbox', { name: 'Next roster search' });
  await more.waitFor();
  await expect(
    toolbar.getByRole('button', { name: 'Add player' }),
  ).toBeVisible();
  await more.focus();
  await page.keyboard.press('Enter');
  await menu.waitFor();
  const pin = menu.getByRole('menuitemcheckbox', {
    name: 'Pin lineup',
    checked: true,
  });
  const copy = menu.getByRole('menuitem', { name: 'Copy lineup' });
  const menuLeft = (await menu.boundingBox()).x;
  await fixture
    .getByRole('button', { name: 'Use short action label' })
    .evaluate((button) => button.click());
  await expect(
    toolbar.getByRole('button', { name: 'Add', exact: true }),
  ).toBeVisible();
  await expect
    .poll(async () => (await menu.boundingBox())?.x)
    .toBeLessThan(menuLeft - 5);
  await expect
    .poll(async () => {
      const [panel, trigger] = await Promise.all([
        menu.boundingBox(),
        more.boundingBox(),
      ]);
      return Math.abs(panel.x - trigger.x);
    })
    .toBeLessThan(2);
  await page.keyboard.press('End');
  assert.equal(
    await copy.evaluate((button) => document.activeElement === button),
    true,
  );
  await page.keyboard.press('ArrowUp');
  assert.equal(
    await pin.evaluate((button) => document.activeElement === button),
    true,
  );
  await page.keyboard.press('Tab');
  await menu.waitFor({ state: 'hidden' });
  assert.equal(
    await next.evaluate((button) => document.activeElement === button),
    true,
  );

  await more.focus();
  await page.keyboard.press('Enter');
  await menu.waitFor();
  await page.keyboard.press('Shift+Tab');
  await menu.waitFor({ state: 'hidden' });
  assert.equal(
    await previous.evaluate((button) => document.activeElement === button),
    true,
  );

  await more.click();
  await copy.click();
  await menu.waitFor({ state: 'hidden' });
  assert.equal(await fixture.getByRole('status').textContent(), 'copy');
  assert.equal(
    await more.evaluate((button) => document.activeElement === button),
    true,
  );
}
