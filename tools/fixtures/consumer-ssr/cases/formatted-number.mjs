import assert from 'node:assert/strict';

export async function check(page) {
  const form = page.locator('jp-ssr-formatted-number form');
  const amount = form.getByRole('textbox', { name: 'Invoice total' });
  const commission = form.getByRole('textbox', { name: 'Commission rate' });
  const entries = (name) =>
    form.evaluate((element, key) => new FormData(element).getAll(key), name);
  assert.equal(
    await amount.inputValue(),
    '9.007.199.254.740.993,1234567890123456789\u00a0€',
  );
  assert.notEqual(
    await amount.getAttribute('id'),
    await commission.getAttribute('id'),
  );
  assert.deepEqual(await entries('commission'), ['-0.125']);

  await amount.focus();
  assert.equal(
    await amount.inputValue(),
    '9007199254740993,1234567890123456789',
  );
  await amount.fill('1,');
  assert.deepEqual(await entries('invoice'), []);
  await amount.press('Tab');
  await form.getByRole('alert').waitFor();
  assert.equal(await amount.inputValue(), '1,');
  assert.equal(await amount.getAttribute('aria-invalid'), 'true');

  await amount.focus();
  await amount.evaluate((input) =>
    input.setSelectionRange(input.value.length, input.value.length),
  );
  await page.keyboard.insertText('25');
  assert.equal(await amount.inputValue(), '1,25');
  assert.deepEqual(await entries('invoice'), ['1.25']);
  await amount.press('Tab');
  assert.equal(await amount.inputValue(), '1,25\u00a0€');

  await form.getByRole('button', { name: 'Reset invoice' }).click();
  assert.deepEqual(await entries('invoice'), [
    '9007199254740993.1234567890123456789',
  ]);
  assert.equal(
    await amount.inputValue(),
    '9.007.199.254.740.993,1234567890123456789\u00a0€',
  );
}
