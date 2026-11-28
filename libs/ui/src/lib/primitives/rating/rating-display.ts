import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  LOCALE_ID,
} from '@angular/core';
import { JP_ICON_PATHS } from '../icon/icon';
import { clampNumber } from '../shared/number-utils';
import { normalizeRatingMax } from './rating-scale';

@Component({
  selector: 'jp-rating-display',
  templateUrl: './rating-display.html',
  styleUrl: './rating-display.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'img', '[attr.aria-label]': 'accessibleName()' },
})
export class JpRatingDisplay {
  readonly value = input<number | null>(null);
  readonly max = input(5);
  readonly label = input('');
  readonly valueText = input('');

  private readonly format = new Intl.NumberFormat(inject(LOCALE_ID), {
    maximumFractionDigits: 20,
  });
  private readonly safeMax = computed(() => normalizeRatingMax(this.max()));
  private readonly safeValue = computed(() => {
    const value = this.value();
    return value === null || !Number.isFinite(value)
      ? null
      : clampNumber(value, 0, this.safeMax());
  });

  protected readonly starPath = JP_ICON_PATHS.star;
  protected readonly fills = computed(() =>
    Array.from(
      { length: this.safeMax() },
      (_, index) => clampNumber((this.safeValue() ?? 0) - index, 0, 1) * 100,
    ),
  );
  protected readonly summary = computed(() => {
    const custom = this.valueText();
    if (custom) return custom;
    const value = this.safeValue();
    return value === null
      ? 'Not rated'
      : `${this.format.format(value)} out of ${this.format.format(this.safeMax())} stars`;
  });
  protected readonly accessibleName = computed(() =>
    this.label() ? `${this.label()}, ${this.summary()}` : this.summary(),
  );
}
