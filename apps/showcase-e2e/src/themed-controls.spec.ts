import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('themed controls: rapid calendar navigation commits the active date', async ({
  page,
}) => {
  await page.goto('/workflows');
  const field = page.getByLabel('Visit date', { exact: true });
  await field.press('ArrowDown');
  const day = page.locator('[data-date="2026-10-19"]');
  await expect(day).toBeFocused();
  await day.evaluate((element) => {
    for (const key of ['ArrowRight', 'Enter'])
      element.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
  });
  await expect(field).toHaveValue('2026-10-20');
  await expect(
    page.getByRole('dialog', { name: 'Visit date calendar' }),
  ).toBeHidden();
  await expect(field).toBeFocused();
});

for (const view of [
  { name: 'desktop', width: 1000, dir: 'ltr' },
  { name: 'narrow', width: 320, dir: 'ltr' },
  { name: 'narrow RTL', width: 320, dir: 'rtl' },
]) {
  test(`themed controls: calendar keyboard, constraints and range selection ${view.name}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: view.width, height: 850 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/workflows');
    await page.evaluate(
      (dir) => (document.documentElement.dir = dir),
      view.dir,
    );
    const field = page.getByLabel('Visit date', { exact: true });
    await expect(field).toHaveAttribute('type', 'text');
    await field.focus();
    await field.press('ArrowDown');
    const calendar = page.getByRole('dialog', { name: 'Visit date calendar' });
    await expect(calendar).toBeVisible();
    await expect(
      calendar.getByRole('button', { name: 'Previous month', exact: true }),
    ).toBeDisabled();
    await expect(
      calendar.getByRole('button', { name: 'Next month', exact: true }),
    ).toBeDisabled();
    await expect(calendar.locator('[data-date="2026-10-19"]')).toBeFocused();
    await expect(calendar.locator('[data-date="2026-09-30"]')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    const panel = await calendar.boundingBox();
    expect(panel!.x).toBeGreaterThanOrEqual(0);
    expect(panel!.x + panel!.width).toBeLessThanOrEqual(view.width);
    expect(panel!.y + panel!.height).toBeLessThanOrEqual(850);
    const audit = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(audit.violations).toEqual([]);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect(field).toHaveValue(
      view.dir === 'rtl' ? '2026-10-18' : '2026-10-20',
    );
    await expect(calendar).toBeHidden();
    await expect(field).toBeFocused();
    await field.press('ArrowDown');
    await page.keyboard.press('Escape');
    await expect(field).toBeFocused();
    const start = page.getByLabel('Start date', { exact: true });
    await start.press('ArrowDown');
    await page
      .getByRole('dialog', { name: 'Start date calendar' })
      .locator('[data-date="2026-10-12"]')
      .click();
    const end = page.getByLabel('End date', { exact: true });
    await end.press('ArrowDown');
    await page
      .getByRole('dialog', { name: 'End date calendar' })
      .locator('[data-date="2026-10-19"]')
      .click();
    await page
      .getByRole('button', { name: 'Save schedule', exact: true })
      .click();
    await expect(
      page.getByRole('status').filter({ hasText: 'Schedule saved.' }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
    ).toBe(false);
  });

  test(`themed controls: time draft, step, cancel and commit ${view.name}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: view.width, height: 850 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/workflows');
    await page.evaluate(
      (dir) => (document.documentElement.dir = dir),
      view.dir,
    );
    const field = page.getByRole('textbox', {
      name: 'Replay reminder',
      exact: true,
    });
    await expect(field).toHaveAttribute('type', 'text');
    await page
      .getByRole('button', { name: 'Choose time', exact: true })
      .click();
    const popup = page.getByRole('dialog', {
      name: 'Replay reminder',
      exact: true,
    });
    await expect(
      popup.getByRole('spinbutton', { name: 'Hour', exact: true }),
    ).toBeFocused();
    const minute = popup.getByRole('spinbutton', {
      name: 'Minute',
      exact: true,
    });
    await minute.fill('07');
    await expect(popup.locator('.jp-time-picker__constraints')).toHaveText(
      'Choose a time from 09:00 to 21:00. Use 15 minute intervals from 09:00.',
    );
    await expect(
      popup.getByRole('button', { name: 'Apply', exact: true }),
    ).toBeDisabled();
    await expect(field).toHaveValue('10:00');
    await minute.fill('15');
    const panel = await popup.boundingBox();
    expect(panel!.x).toBeGreaterThanOrEqual(0);
    expect(panel!.x + panel!.width).toBeLessThanOrEqual(view.width);
    expect(panel!.y + panel!.height).toBeLessThanOrEqual(850);
    const audit = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(audit.violations).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(popup).toBeHidden();
    await expect(field).toHaveValue('10:00');
    await expect(field).toBeFocused();
    await field.press('Alt+ArrowDown');
    await expect(
      popup.getByRole('spinbutton', { name: 'Hour', exact: true }),
    ).toBeFocused();
    await popup
      .getByRole('spinbutton', { name: 'Minute', exact: true })
      .press('ArrowUp');
    await expect(
      popup.getByRole('spinbutton', { name: 'Minute', exact: true }),
    ).toHaveValue('15');
    await popup.getByRole('button', { name: 'Apply', exact: true }).click();
    await expect(field).toHaveValue('10:15');
    await expect(field).toBeFocused();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
    ).toBe(false);
  });
}

test('themed controls: upload trigger keeps file chooser behavior and hides browser chrome', async ({
  page,
}) => {
  await page.goto('/workflows');
  const input = page.getByLabel('Schedule files', { exact: true });
  await expect(input).toBeHidden();
  const chooser = page.waitForEvent('filechooser');
  await page
    .getByRole('button', { name: 'Choose files: Schedule files', exact: true })
    .click();
  await (
    await chooser
  ).setFiles({
    name: 'schedule.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('Riverbend schedule'),
  });
  await expect(page.locator('jp-file-upload')).toContainText('schedule.txt');
  await expect(page.locator('jp-file-upload')).toContainText('Ready');
});

test('themed controls: bounded calendar ignores unavailable month navigation', async ({
  page,
}) => {
  await page.goto('/workflows');
  await page
    .getByRole('button', { name: 'Choose Visit date', exact: true })
    .click();
  const popup = page.getByRole('dialog', { name: 'Visit date calendar' });
  await expect(
    popup.getByRole('button', { name: 'Next month' }),
  ).toBeDisabled();
  await expect(
    popup.getByRole('button', { name: 'Previous month' }),
  ).toBeDisabled();
  // A disabled native button must not navigate or dismiss the calendar.
  await popup
    .getByRole('button', { name: 'Next month' })
    .click({ force: true });
  await expect(popup).toBeVisible();
  await expect(popup).toContainText('October 2026');
  await popup.locator('[data-date="2026-10-20"]').click();
  await expect(page.getByLabel('Visit date', { exact: true })).toHaveValue(
    '2026-10-20',
  );
});

test('themed controls: compact parent fields fit dates and hosts do not create browser tooltips', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1000, height: 1000 });
  await page.goto('/workflows');
  await expect(page.locator('[title]')).toHaveCount(0);
  const start = page.getByLabel('Start date', { exact: true });
  const end = page.getByLabel('End date', { exact: true });
  const first = await start.boundingBox(),
    last = await end.boundingBox();
  expect(last!.y).toBeGreaterThan(first!.y + first!.height);
  for (const field of [start, end]) {
    expect(
      await field.evaluate(
        (el: HTMLInputElement) => el.scrollWidth - el.clientWidth,
      ),
    ).toBeLessThanOrEqual(1);
  }
});
