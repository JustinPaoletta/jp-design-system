import {
  canonicalDecimal,
  compareDecimals,
  editableLocalizedDecimal,
  formatLocalizedDecimal,
  localizedDecimal,
  parseLocalizedDecimal,
  type NumberFormat,
} from './localized-decimal';

function profile(locale: string, format: NumberFormat, currency = '') {
  const result = localizedDecimal(locale, format, currency);
  if (!result) throw new Error('The test locale and format must be supported.');
  return result;
}

describe('exact localized decimals', () => {
  it.each([0, Infinity, undefined, '', '.2', '1\n', '1.0.0', ' 42', '1e2'])(
    'rejects %p as a programmatic decimal',
    (value) => expect(canonicalDecimal(value)).toBeNull(),
  );

  it.each([
    ['-1', '0', -1],
    ['0', '-1', 1],
    ['-10', '-9', -1],
    ['-27', '-20', -1],
    ['-27.1', '-27.01', -1],
    ['10', '9', 1],
    ['99.01', '99.02', -1],
    ['99.01', '99.01', 0],
  ] as const)('compares %s with %s exactly', (left, right, ordering) => {
    expect(compareDecimals(left, right)).toBe(ordering);
  });

  it('learns the display grouping threshold separately from permitted grouping', () => {
    const locale = profile('es-ES', 'decimal');
    expect(formatLocalizedDecimal('1234.5', locale, 0)).toBe('1234,5');
    expect(formatLocalizedDecimal('12345.5', locale, 0)).toBe('12.345,5');
    expect(parseLocalizedDecimal('1.234,5', locale).value).toBe('1234.5');
    expect(parseLocalizedDecimal('1234.567,5', locale).malformed).toBe(true);
    expect(parseLocalizedDecimal('.123,5', locale).malformed).toBe(true);
    expect(parseLocalizedDecimal(',5', locale).value).toBe('0.5');
    expect(parseLocalizedDecimal('1,2x', locale).malformed).toBe(true);
    expect(parseLocalizedDecimal('1,2,3', locale).malformed).toBe(true);
  });

  it('uses localized signs without requiring a currency symbol during editing', () => {
    const locale = profile('sv-SE', 'currency', 'SEK');
    const display = '−1\u00a0234,50\u00a0kr';
    expect(formatLocalizedDecimal('-1234.5', locale, 2)).toBe(display);
    expect(parseLocalizedDecimal('−1234,5', locale).value).toBe('-1234.5');
    expect(parseLocalizedDecimal('-1234,5', locale).value).toBe('-1234.5');
    expect(parseLocalizedDecimal('+1234,5', locale).value).toBe('1234.5');
    expect(parseLocalizedDecimal(display, locale).value).toBe('-1234.5');
    const edit = editableLocalizedDecimal(display, '-1234.5', locale);
    expect(edit.text).toBe('−1234,50');
    expect(edit.offset(0)).toBe(0);
    expect(edit.offset(display.length)).toBe(edit.text.length);
  });

  it('keeps a tiny percent ratio and an integer percent exact in both directions', () => {
    const locale = profile('en-US', 'percent');
    expect(formatLocalizedDecimal('2', locale, 0)).toBe('200%');
    expect(parseLocalizedDecimal('200%', locale).value).toBe('2');
    expect(parseLocalizedDecimal('0.002%', locale).value).toBe('0.00002');
    expect(formatLocalizedDecimal('0.00002', locale, 0)).toBe('0.002%');
  });

  it('returns a configuration failure for unknown locales or malformed currency', () => {
    expect(localizedDecimal('zz-ZZ', 'decimal', '')).toBeNull();
    expect(localizedDecimal('en_US', 'decimal', '')).toBeNull();
    expect(localizedDecimal('en-US', 'currency', 'US')).toBeNull();
  });
});
