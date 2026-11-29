import { expect } from '@playwright/test';

export async function check(page) {
  const scope = page.locator('jp-ssr-basic');
  const field = scope.getByRole('textbox', { name: 'Match notes' });
  await expect(field).toHaveValue('Ready for the next match');
  await field.fill('Lineup confirmed');
  await expect(field).toHaveValue('Lineup confirmed');

  const location = scope.getByRole('combobox', { name: 'Match location' });
  await location.click();
  await page.getByRole('option', { name: 'Away', exact: true }).click();
  await expect(location).toHaveText('Away');

  const row = scope.getByRole('button', { name: /hide details/i });
  await row.click();
  await expect(scope.locator('[data-ssr-detail]')).toHaveCount(0);
  await scope.getByRole('button', { name: /show details/i }).click();
  await expect(scope.locator('[data-ssr-detail]')).toHaveText(
    'Clemente details',
  );
}
