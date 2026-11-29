import { expect } from '@playwright/test';

export async function check(page) {
  const onboarding = page.locator('jp-ssr-onboarding');
  const tipOpener = onboarding.getByRole('button', {
    name: 'Show the roster tip',
  });
  await tipOpener.click();
  const tip = onboarding.getByRole('dialog', { name: 'Review roster options' });
  await expect(tip).toBeVisible();
  await expect(tip).not.toHaveAttribute('aria-modal');
  await expect(tip.getByRole('heading')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(tip).toHaveCount(0);
  await expect(tipOpener).toBeFocused();

  const starter = onboarding.getByRole('button', {
    name: 'Start the lineup tour',
  });
  const targets = onboarding.getByRole('region', {
    name: 'Lineup tour targets',
  });
  await targets.scrollIntoViewIfNeeded();
  await starter.click();
  const lineup = onboarding.getByRole('dialog', {
    name: 'Review the starting lineup',
  });
  await expect(lineup).toBeVisible();
  await expect(lineup).not.toHaveAttribute('aria-modal');
  await expect(lineup.getByText('Step 1 of 2')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(lineup.getByRole('button', { name: 'Dismiss' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(lineup.getByRole('button', { name: 'Skip tour' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(lineup.getByRole('button', { name: 'Next' })).toBeFocused();
  await page.keyboard.press('Tab');
  expect(
    await lineup.evaluate((element) =>
      element.contains(document.activeElement),
    ),
  ).toBe(false);

  await lineup.getByRole('button', { name: 'Next' }).click();
  const notes = onboarding.getByRole('dialog', { name: 'Read the game notes' });
  await expect(notes).toBeVisible();
  await expect(notes).toHaveAttribute('aria-modal', 'true');
  expect(await notes.evaluate((element) => element.matches(':modal'))).toBe(
    true,
  );
  await expect(
    notes.getByText('Review the notes from the coach.'),
  ).toBeVisible();
  await expect(notes.getByRole('button', { name: 'Dismiss' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(notes.getByRole('button', { name: 'Finish' })).toBeFocused();
  await notes.getByRole('button', { name: 'Previous' }).click();
  await expect(lineup.getByRole('heading')).toBeFocused();
  await expect(lineup).not.toHaveAttribute('aria-modal');

  await targets.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expect(lineup).toHaveAttribute('aria-modal', 'true');
  await targets.evaluate((element) => {
    element.scrollTop = 0;
  });
  await expect(lineup).toHaveAttribute('aria-modal', 'true');
  await lineup.getByRole('button', { name: 'Skip tour' }).click();
  await expect(lineup).toHaveCount(0);
  await expect(onboarding.locator('[data-ssr-tour-result]')).toHaveText(
    'skipped',
  );
  await expect(starter).toBeFocused();
}
