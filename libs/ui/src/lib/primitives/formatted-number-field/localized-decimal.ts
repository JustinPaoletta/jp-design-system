export type NumberFormat = 'decimal' | 'currency' | 'percent';

interface Grouping {
  separator: string;
  primary: number;
  secondary: number;
  minimumDigits: number;
}

interface Affix {
  prefix: string;
  suffix: string;
}

export interface LocalizedDecimal {
  format: NumberFormat;
  decimal: string;
  grouping: Grouping | null;
  digits: readonly string[];
  minus: string;
  plus: string;
  positive: Affix;
  negative: Affix;
  currencyFractionDigits: number;
}

export interface DecimalEntry {
  value: string | null;
  malformed: boolean;
}

const invalidEntry: DecimalEntry = { value: null, malformed: true };
export const emptyEntry: DecimalEntry = { value: null, malformed: false };

export function canonicalDecimal(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const match = /^(-?)([0-9]+)(?:\.([0-9]+))?$/.exec(input);
  // A regexp's end anchor can allow a final line break.
  if (!match || match[0] !== input) return null;
  const integer = match[2].replace(/^0+(?=[0-9])/, '');
  const fraction = (match[3] ?? '').replace(/0+$/, '');
  if (integer === '0' && !fraction) return '0';
  return match[1] + integer + (fraction ? '.' + fraction : '');
}

function decimalParts(value: string) {
  const negative = value.startsWith('-');
  const [integer, fraction = ''] = (negative ? value.slice(1) : value).split(
    '.',
  );
  return { negative, integer, fraction };
}

function shiftDecimal(value: string, places: 2 | -2): string {
  const { negative, integer, fraction } = decimalParts(value);
  const digits = integer + fraction;
  const point = integer.length + places;
  const left = point > 0 ? digits.slice(0, point).padEnd(point, '0') : '0';
  const right = point < 0 ? '0'.repeat(-point) + digits : digits.slice(point);
  const shifted = (negative ? '-' : '') + left + (right ? '.' + right : '');
  return canonicalDecimal(shifted) ?? '0';
}

export function compareDecimals(left: string, right: string): number {
  const a = decimalParts(left);
  const b = decimalParts(right);
  if (a.negative !== b.negative) return a.negative ? -1 : 1;
  const sign = a.negative ? -1 : 1;
  const difference = a.integer.length - b.integer.length;
  if (difference) return Math.sign(difference) * sign;
  if (a.integer !== b.integer) return (a.integer < b.integer ? -1 : 1) * sign;
  if (a.fraction === b.fraction) return 0;
  return (a.fraction < b.fraction ? -1 : 1) * sign;
}

export function displayFractionDigits(
  value: string,
  format: NumberFormat,
): number {
  const displayed = format === 'percent' ? shiftDecimal(value, 2) : value;
  return decimalParts(displayed).fraction.length;
}

function affix(parts: Intl.NumberFormatPart[]): Affix {
  const start = parts.findIndex(({ type }) => type === 'integer');
  const end = parts.findIndex(({ type }) => type === 'fraction');
  return {
    prefix: parts
      .slice(0, start)
      .map(({ value }) => value)
      .join(''),
    suffix: parts
      .slice(end + 1)
      .map(({ value }) => value)
      .join(''),
  };
}

/** Use fixed probes for locale rules. Read and render user values as digits. */
export function localizedDecimal(
  locale: string,
  format: NumberFormat,
  currency: string,
): LocalizedDecimal | null {
  try {
    if (!Intl.NumberFormat.supportedLocalesOf(locale).length) return null;
    const options: Intl.NumberFormatOptions = { style: format };
    if (format === 'currency') options.currency = currency;
    const formatter = new Intl.NumberFormat(locale, {
      ...options,
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    const digits = new Intl.NumberFormat(locale, { useGrouping: false });
    const factor = format === 'percent' ? 100 : 1;
    const wide = 1234567890123.4 / factor;
    const positive = formatter.formatToParts(wide);
    const negative = formatter.formatToParts(-wide);
    const digitsByValue = Array.from({ length: 10 }, (_, digit) =>
      digits.format(digit),
    );
    const separator = positive.find(({ type }) => type === 'group')?.value;
    let grouping: Grouping | null = null;
    if (separator) {
      const widths = positive
        .filter(({ type }) => type === 'integer')
        .map(({ value }) => Array.from(value).length);
      const primary = widths[widths.length - 1];
      const secondary = widths[widths.length - 2];
      let minimumDigits = primary + 1;
      while (
        minimumDigits < 13 &&
        !formatter
          .formatToParts(10 ** (minimumDigits - 1) / factor)
          .some(({ type }) => type === 'group')
      ) {
        minimumDigits++;
      }
      grouping = { separator, primary, secondary, minimumDigits };
    }
    return {
      format,
      decimal: positive.find(({ type }) => type === 'decimal')?.value ?? '.',
      grouping,
      digits: digitsByValue,
      minus: negative.find(({ type }) => type === 'minusSign')?.value ?? '-',
      plus:
        new Intl.NumberFormat(locale, { signDisplay: 'always' })
          .formatToParts(1)
          .find(({ type }) => type === 'plusSign')?.value ?? '+',
      positive: affix(positive),
      negative: affix(negative),
      currencyFractionDigits:
        format === 'currency'
          ? (new Intl.NumberFormat(locale, options).resolvedOptions()
              .minimumFractionDigits ?? 0)
          : 0,
    };
  } catch {
    return null;
  }
}

function withoutDirectionMarks(text: string): string {
  return text.replace(/[\u061c\u200e\u200f]/g, '');
}

function removeAffix(text: string, pattern: Affix): string | null {
  const prefix = withoutDirectionMarks(pattern.prefix);
  const suffix = withoutDirectionMarks(pattern.suffix);
  if (
    (!prefix && !suffix) ||
    !text.startsWith(prefix) ||
    !text.endsWith(suffix) ||
    text.length < prefix.length + suffix.length
  )
    return null;
  return text.slice(prefix.length, text.length - suffix.length);
}

function removeSign(text: string, locale: LocalizedDecimal) {
  const negative = removeAffix(text, locale.negative);
  if (negative !== null) return { negative: true, number: negative };
  const positive = removeAffix(text, locale.positive);
  if (positive !== null) return { negative: false, number: positive };
  for (const sign of [locale.minus, '-']) {
    if (text.startsWith(sign))
      return { negative: true, number: text.slice(sign.length) };
  }
  for (const sign of [locale.plus, '+']) {
    if (text.startsWith(sign))
      return { negative: false, number: text.slice(sign.length) };
  }
  return { negative: false, number: text };
}

function asciiDigits(text: string, locale: LocalizedDecimal): string {
  return Array.from(text, (character) => {
    const digit = locale.digits.indexOf(character);
    return digit < 0 ? character : String(digit);
  }).join('');
}

function ungroup(integer: string, grouping: Grouping | null): string | null {
  if (!grouping || !integer.includes(grouping.separator)) return integer;
  const groups = integer.split(grouping.separator);
  const first = groups[0].length;
  const last = groups[groups.length - 1].length;
  if (
    first < 1 ||
    first > grouping.secondary ||
    last !== grouping.primary ||
    groups.slice(1, -1).some((group) => group.length !== grouping.secondary)
  )
    return null;
  return groups.join('');
}

export function parseLocalizedDecimal(
  text: string,
  locale: LocalizedDecimal,
): DecimalEntry {
  if (!text.trim()) return emptyEntry;
  const { negative, number } = removeSign(withoutDirectionMarks(text), locale);
  const parts = asciiDigits(number, locale).split(locale.decimal);
  const integer = ungroup(parts[0], locale.grouping);
  const fraction = parts[1];
  if (
    integer === null ||
    /[^0-9]/.test(integer) ||
    parts.length > 2 ||
    fraction === '' ||
    (fraction !== undefined && /[^0-9]/.test(fraction)) ||
    (!integer && !fraction)
  )
    return invalidEntry;
  const value = canonicalDecimal(
    (negative ? '-' : '') +
      (integer || '0') +
      (fraction === undefined ? '' : '.' + fraction),
  );
  if (value === null) return invalidEntry;
  return {
    value: locale.format === 'percent' ? shiftDecimal(value, -2) : value,
    malformed: false,
  };
}

function group(integer: string, grouping: Grouping | null): string {
  if (!grouping || integer.length < grouping.minimumDigits) return integer;
  const parts = [];
  let end = integer.length;
  let width = grouping.primary;
  while (end > width) {
    parts.push(integer.slice(end - width, end));
    end -= width;
    width = grouping.secondary;
  }
  parts.push(integer.slice(0, end));
  return parts.reverse().join(grouping.separator);
}

export function formatLocalizedDecimal(
  value: string,
  locale: LocalizedDecimal,
  minimumFractionDigits: number,
): string {
  const displayed =
    locale.format === 'percent' ? shiftDecimal(value, 2) : value;
  const { negative, integer, fraction } = decimalParts(displayed);
  const { prefix, suffix } = negative ? locale.negative : locale.positive;
  const translate = (digits: string) =>
    digits.replace(
      /[0-9]/g,
      (digit) => locale.digits[digit.charCodeAt(0) - 48],
    );
  const grouped = translate(group(integer, locale.grouping));
  const padded = fraction.padEnd(minimumFractionDigits, '0');
  return (
    prefix +
    grouped +
    (padded ? locale.decimal + translate(padded) : '') +
    suffix
  );
}

export function editableLocalizedDecimal(
  display: string,
  value: string,
  locale: LocalizedDecimal,
) {
  const negative = value.startsWith('-');
  const { prefix, suffix } = negative ? locale.negative : locale.positive;
  const number = display.slice(prefix.length, display.length - suffix.length);
  const separator = locale.grouping?.separator;
  const omitGrouping = (text: string) =>
    separator ? text.split(separator).join('') : text;
  const sign = negative ? locale.minus : '';
  return {
    text: sign + omitGrouping(number),
    offset: (position: number) =>
      position === 0
        ? 0
        : sign.length +
          omitGrouping(number.slice(0, Math.max(0, position - prefix.length)))
            .length,
  };
}
