export function createChartFormatter(
  locale: string,
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  try {
    return new Intl.NumberFormat(locale, options);
  } catch {
    return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  }
}

export function isChartLabel(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}
