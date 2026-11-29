import { expect } from '@playwright/test';

export async function check(page) {
  const fixture = page.locator('jp-ssr-color-picker');
  const trigger = fixture.getByRole('button', { name: /Jersey color/ });
  const panel = fixture.getByRole('dialog', { name: 'Jersey color' });
  const draft = panel.getByRole('textbox', { name: 'Hex color' });
  const value = fixture.locator('output');
  const data = () =>
    fixture
      .locator('form')
      .evaluate((form) => [...new FormData(form).entries()]);

  await trigger.press('Enter');
  await expect(draft).toBeFocused();
  await panel.getByRole('button', { name: 'Dugout blue' }).click();
  await expect(draft).toHaveValue('#164BA0');
  await expect(value).toHaveText('#C69A54');
  expect(await data()).toEqual([['jerseyColor', '#C69A54']]);
  await panel.getByRole('button', { name: 'Cancel' }).click();
  await expect(panel).toHaveCount(0);
  await expect(trigger).toBeFocused();

  await trigger.click();
  await expect(draft).toHaveValue('#C69A54');
  await panel.getByRole('slider', { name: 'Lightness' }).press('End');
  await expect(draft).toHaveValue('#FFFFFF');
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(value).toHaveText('#C69A54');

  await trigger.click();
  await draft.fill('#000000ff');
  const apply = panel.getByRole('button', { name: 'Apply' });
  await expect(apply).toBeDisabled();
  await draft.fill('#164ba0');
  await apply.click();
  await expect(panel).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(value).toHaveText('#164BA0');
  expect(await data()).toEqual([['jerseyColor', '#164BA0']]);

  const afterCanceledReset = await fixture.locator('form').evaluate((form) => {
    window.addEventListener('reset', (event) => event.preventDefault(), {
      once: true,
    });
    form.reset();
    return [...new FormData(form).entries()];
  });
  expect(afterCanceledReset).toEqual([['jerseyColor', '#164BA0']]);
  await expect(value).toHaveText('#164BA0');

  const afterReset = await fixture.locator('form').evaluate((form) => {
    form.reset();
    return [...new FormData(form).entries()];
  });
  expect(afterReset).toEqual([]);
  await expect(value).toBeEmpty();
  await expect(trigger).toHaveText(/No color selected/);
}
