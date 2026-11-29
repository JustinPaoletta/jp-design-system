import { expect } from '@playwright/test';

export async function check(page) {
  const overlays = page.locator('jp-ssr-overlays');
  const initial = overlays.getByRole('dialog', { name: 'Review game notes' });
  if (await initial.isVisible()) {
    await initial.getByRole('button', { name: 'Finish review' }).click();
    await expect(initial).toHaveCount(0);
  }

  const launcher = overlays.getByRole('button', { name: 'Open roster drawer' });
  await launcher.focus();
  await page.keyboard.press('Enter');
  const drawer = overlays.getByRole('dialog', { name: 'Roster drawer' });
  await expect(drawer).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(drawer).toHaveCount(0);
  await expect(launcher).toBeFocused();
  await launcher.click();
  await drawer.getByRole('button', { name: 'Use roster' }).click();
  const result = overlays.locator('[data-ssr-overlay-result]');
  await expect(result).toHaveText('Roster used');
  await expect(drawer).toBeHidden();

  const outerTrigger = overlays.getByRole('button', {
    name: 'Open lineup options',
  });
  await outerTrigger.click();
  const outer = overlays.getByRole('region', { name: 'Lineup options' });
  await expect(outer).toBeVisible();
  const innerTrigger = outer.getByRole('button', {
    name: 'Open lineup details',
  });
  await innerTrigger.click();
  const inner = outer.getByRole('region', { name: 'Lineup details' });
  await expect(inner).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(inner).toBeHidden();
  await expect(outer).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(outer).toBeHidden();

  await overlays.getByRole('button', { name: 'Lineup actions' }).click();
  const item = overlays.getByRole('menuitem', { name: 'Copy lineup' });
  await expect(item).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(result).toHaveText('Lineup copied');

  const context = overlays.getByRole('group', { name: 'Roster entry' });
  await context.focus();
  await page.keyboard.press('Shift+F10');
  await expect(
    overlays.getByRole('menuitem', { name: 'View entry' }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(result).toHaveText('view-entry');

  const tooltipTrigger = overlays.getByRole('button', { name: 'Lineup help' });
  await tooltipTrigger.focus();
  const tooltip = overlays.getByRole('tooltip');
  await expect(tooltip).toHaveText('Complete the lineup before submitting.');
  await expect(tooltipTrigger).toHaveAttribute(
    'aria-describedby',
    await tooltip.getAttribute('id'),
  );
  await page.keyboard.press('Escape');
  await expect(tooltip).toBeHidden();

  await overlays.getByRole('button', { name: 'Open roster commands' }).click();
  const commandSearch = overlays.getByRole('combobox', {
    name: 'Find a roster command',
  });
  await expect(commandSearch).toBeFocused();
  await commandSearch.fill('edit');
  await expect(
    overlays.getByRole('option', { name: 'Edit roster' }),
  ).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(result).toHaveText('edit-roster');

  const first = overlays.getByRole('button', { name: 'First lineup action' });
  const last = overlays.getByRole('button', { name: 'Last lineup action' });
  await last.focus();
  await page.keyboard.press('Tab');
  await expect(first).toBeFocused();
}
