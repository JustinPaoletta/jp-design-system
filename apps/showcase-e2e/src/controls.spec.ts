import { expect, test } from '@playwright/test';

test.describe('controls', () => {
  test('renders shell, primary button, and accepts input', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/controls');

    const shell = page.locator('jp-app-shell');
    const primaryButton = page.locator('jp-button.jp-button--primary button');
    const emailInput = page.getByRole('textbox', {
      name: 'Email',
      exact: true,
    });

    await expect(shell).toBeVisible();
    await expect(page.locator('h1')).toContainText('Controls');
    await expect(primaryButton).toBeVisible();
    await expect(primaryButton).toContainText('Save');

    await emailInput.fill('notes@riverbend.example');
    await expect(emailInput).toHaveValue('notes@riverbend.example');
  });

  test('lays out contact fields in two columns on desktop and one on mobile', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/controls');
    const editor = page.locator('.schedule-editor');
    const contact = editor.locator('.schedule-editor__contact');
    await expect(editor).toHaveCSS('max-inline-size', '768px');
    await expect(contact).toHaveCSS('display', 'grid');
    await expect(contact).toHaveCSS('grid-template-columns', /^\S+ \S+$/);

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(editor).toHaveCSS('padding-inline-start', '16px');
    await expect(contact).toHaveCSS('grid-template-columns', /^\S+$/);
  });

  test('preview density preserves schedule form values', async ({ page }) => {
    await page.goto('/controls');
    const email = page.getByRole('textbox', { name: 'Email', exact: true });
    const notes = page.getByRole('textbox', { name: 'Your visit notes' });
    const role = page.getByRole('combobox', { name: 'Archive role' });
    const messages = page.getByRole('checkbox', {
      name: 'Get Discovery Day updates',
    });
    const save = page.getByRole('button', { name: 'Save', exact: true });
    const preview = page
      .locator('details')
      .filter({ hasText: 'Preview settings' });
    const compact = page.getByRole('switch', { name: 'Compact density' });

    await email.fill('notes@riverbend.example');
    await notes.fill('Confirm the program times before the doors open.');
    await role.click();
    await page.getByRole('option', { name: 'Manager', exact: true }).click();
    await messages.uncheck();
    const defaultHeight = await save.evaluate(
      (el) => el.getBoundingClientRect().height,
    );
    await expect(compact).toBeHidden();
    await preview.locator('summary').click();
    await compact.click();
    await expect(compact).toHaveAttribute('aria-checked', 'true');
    await expect
      .poll(() => save.evaluate((el) => el.getBoundingClientRect().height))
      .toBeLessThan(defaultHeight);
    await preview.locator('summary').click();
    await expect(compact).toBeHidden();

    await expect(email).toHaveValue('notes@riverbend.example');
    await expect(notes).toHaveValue(
      'Confirm the program times before the doors open.',
    );
    await expect(role).toHaveText('Manager');
    await expect(messages).not.toBeChecked();

    await preview.locator('summary').click();
    await compact.click();
    await expect(compact).toHaveAttribute('aria-checked', 'false');
    await expect
      .poll(() => save.evaluate((el) => el.getBoundingClientRect().height))
      .toBe(defaultHeight);
  });

  test('saves, cancels, resets, and removes a schedule in the preview', async ({
    page,
  }) => {
    await page.goto('/controls');
    const email = page.getByRole('textbox', { name: 'Email', exact: true });
    const notes = page.getByRole('textbox', { name: 'Your visit notes' });
    const role = page.getByRole('combobox', { name: 'Archive role' });
    const messages = page.getByRole('checkbox', {
      name: 'Get Discovery Day updates',
    });
    const status = page.getByRole('status');

    await email.fill('notes@riverbend.example');
    await notes.fill('Confirm the program times before the doors open.');
    await role.click();
    await page.getByRole('option', { name: 'Manager', exact: true }).click();
    await messages.uncheck();
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(status).toHaveText('Visit notes saved in this preview.');

    await email.fill('unsaved@riverbend.example');
    await notes.fill('Unsaved schedule change.');
    await role.click();
    await page.getByRole('option', { name: 'Visitor', exact: true }).click();
    await messages.check();
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(email).toHaveValue('notes@riverbend.example');
    await expect(notes).toHaveValue(
      'Confirm the program times before the doors open.',
    );
    await expect(role).toHaveText('Manager');
    await expect(messages).not.toBeChecked();
    await expect(status).toHaveText('Changes canceled.');

    await page.getByRole('button', { name: 'Reset', exact: true }).click();
    await expect(email).toHaveValue('visitor@riverbend.example');
    await expect(notes).toHaveValue('');
    await expect(role).toHaveText('Program coordinator');
    await expect(messages).toBeChecked();
    await expect(status).toHaveText('Default schedule restored.');

    const remove = page.getByRole('button', {
      name: 'Delete schedule',
      exact: true,
    });
    await remove.click();
    await expect(status).toHaveText(
      'Saved schedule removed from this preview.',
    );
    await expect(remove).toBeDisabled();
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(remove).toBeEnabled();
  });

  test('role keyboard choices commit on Enter and Escape preserves the saved value', async ({
    page,
  }) => {
    await page.goto('/controls');
    const role = page.getByRole('combobox', { name: 'Archive role' });
    const status = page.getByRole('status', { includeHidden: true });
    await expect(role).toHaveText('Program coordinator');
    await role.focus();
    await role.press('Enter');
    await expect(page.getByRole('listbox')).toBeVisible();
    await expect(
      page.getByRole('option', { name: 'Program coordinator', exact: true }),
    ).toHaveAttribute('aria-selected', 'true');
    await role.press('Home');
    await role.press('Escape');
    await expect(page.getByRole('listbox')).toBeHidden();
    await expect(role).toBeFocused();
    await expect(role).toHaveText('Program coordinator');
    await expect(status).toBeEmpty();

    await role.press('Space');
    await role.press('Home');
    await role.press('Enter');
    await expect(role).toHaveText('Manager');
    await expect(page.getByRole('listbox')).toBeHidden();
    await expect(status).toBeEmpty();
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(status).toHaveText('Visit notes saved in this preview.');
    await page.getByRole('button', { name: 'Reset', exact: true }).click();
    await expect(role).toHaveText('Program coordinator');
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(role).toHaveText('Manager');
  });
});
