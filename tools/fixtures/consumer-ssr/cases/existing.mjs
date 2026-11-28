import { expect } from '@playwright/test';

export async function check(page) {
  const scope = page.locator('jp-ssr-existing');
  await expect(
    scope.getByRole('textbox', { name: 'Project name' }),
  ).toHaveValue('Smoke project');
  await expect(scope.getByRole('radio', { name: 'Private' })).toBeChecked();
  await expect(scope.locator('jp-chart .plot')).toHaveAttribute(
    'data-rendered',
    'true',
  );
  await scope.getByRole('tab', { name: 'Settings' }).click();
  await expect(scope.getByRole('tabpanel', { name: 'Settings' })).toHaveText(
    'Project settings',
  );
}
