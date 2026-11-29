import { expect } from '@playwright/test';

export async function check(page) {
  const form = page.locator('jp-ssr-verification-code form');
  const field = form.locator('jp-verification-code-input').first();
  const code = field.getByRole('textbox', { name: 'Test verification code' });
  const backup = form.getByRole('textbox', { name: 'Test backup code' });
  const clear = form.getByRole('button', { name: 'Clear test code' });

  await expect(field.locator('input')).toHaveCount(1);
  await expect(code).toHaveAttribute('inputmode', 'numeric');
  await expect(code).toHaveAttribute('dir', 'ltr');
  await expect(code).toHaveAccessibleDescription('Enter six digits.');
  await expect(code).toHaveValue('000123');
  await expect(form).toHaveAttribute('data-completions', '0');
  expect(await field.locator('label').getAttribute('for')).toBe(
    await code.getAttribute('id'),
  );
  expect(await code.getAttribute('id')).not.toBe(
    await backup.getAttribute('id'),
  );

  await clear.click();
  await expect(code).toHaveValue('');
  await clear.focus();
  await page.keyboard.press('Tab');
  await expect(code).toBeFocused();
  await code.pressSequentially('01234');
  await expect(form).toHaveAttribute('data-completions', '0');
  await code.press('5');
  await expect(form).toHaveAttribute('data-completed-code', '012345');
  await expect(form).toHaveAttribute('data-completions', '1');
  await expect(code).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(backup).toBeFocused();
  await expect(form).toHaveAttribute('data-touched', 'true');

  await code.focus();
  await code.selectText();
  await page.keyboard.insertText('00-12 34');
  await expect(code).toHaveValue('001234');
  await expect(form).toHaveAttribute('data-completions', '2');
  await code.evaluate((input) => input.setSelectionRange(2, 4));
  await page.keyboard.insertText('9-8');
  await expect(code).toHaveValue('009834');
  await expect(form).toHaveAttribute('data-code', '009834');
  await expect(form).toHaveAttribute('data-completed-code', '009834');
  await expect(form).toHaveAttribute('data-completions', '3');
  expect(await code.evaluate((input) => input.selectionStart)).toBe(4);
  expect(
    await form.evaluate((element) => new FormData(element).getAll('testCode')),
  ).toEqual(['009834']);

  await code.press('x');
  await expect(code).toHaveValue('009834');
  expect(await code.evaluate((input) => input.selectionStart)).toBe(4);
  await code.press('7');
  await expect(code).toHaveValue('0098734');
  await expect(code).toHaveAccessibleDescription('Enter all six digits.');
  await expect(form).toHaveAttribute('data-completions', '3');
  expect(await code.evaluate((input) => input.validity.patternMismatch)).toBe(
    true,
  );

  if (page.context().browser()?.browserType().name() === 'chromium') {
    await page.emulateMedia({ forcedColors: 'active' });
    try {
      await clear.focus();
      await page.keyboard.press('Tab');
      await expect(code).toBeFocused();
      const row = field.locator('.jp-input__row');
      await expect(row).toHaveCSS('border-top-style', 'dashed');
      await expect(row).toHaveCSS('outline-style', 'solid');
    } finally {
      await page.emulateMedia({ forcedColors: 'none' });
    }
  }

  await clear.click();
  await expect(code).toHaveValue('');
  await expect(form).toHaveAttribute('data-completions', '3');
  await form.evaluate((element) => element.reset());
  await expect(code).toHaveValue('000123');
  await expect(form).toHaveAttribute('data-code', '000123');
  await expect(form).toHaveAttribute('data-completions', '3');

  await code.fill('005678');
  await expect(form).toHaveAttribute('data-completions', '4');
  await page.evaluate(() => {
    window.addEventListener('reset', (event) => event.preventDefault(), {
      once: true,
    });
  });
  const reset = form.getByRole('button', { name: 'Reset test form' });
  await reset.click();
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 0)));
  await expect(code).toHaveValue('005678');
  await expect(form).toHaveAttribute('data-code', '005678');
  await reset.click();
  await expect(code).toHaveValue('000123');
  await expect(form).toHaveAttribute('data-code', '000123');
  await expect(form).toHaveAttribute('data-completions', '4');
}
