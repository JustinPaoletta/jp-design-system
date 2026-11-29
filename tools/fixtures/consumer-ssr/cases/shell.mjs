import { expect } from '@playwright/test';

export async function check(page) {
  const scope = page.locator('jp-ssr-shell');
  await expect(scope.locator('jp-media img')).toHaveClass('loaded');
  await expect(scope.locator('jp-avatar img')).toHaveClass('loaded');

  await scope.getByRole('button', { name: 'Announce status' }).click();
  await expect(page.locator('jp-live-announcer [role=status]')).toHaveText(
    'Match ready',
  );
  await scope.getByRole('button', { name: 'Open fixture assistant' }).click();
  await expect(scope.getByRole('log')).toContainText(
    'Check the batting order.',
  );
  await scope.getByRole('button', { name: 'Close assistant' }).click();

  const toast = scope.locator('jp-toast-outlet jp-toast');
  await expect(toast).toHaveText('Match entry added');
  await toast.getByRole('button').click();
  await expect(toast).toHaveCount(0);
}
