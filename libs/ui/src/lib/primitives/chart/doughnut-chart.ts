import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import type { ChartConfiguration } from 'chart.js';
import { JP_MESSAGES } from '../../i18n';
import { JP_DEFAULT_CHART_MESSAGES } from '../../i18n/messages';
import { JpButton } from '../button/button';
import { JpIcon } from '../icon/icon';
import { createChartFormatter, isChartLabel } from './chart-data';
import { injectChartPlot, type ChartColor } from './chart-plot';

export interface JpDoughnutChartSegment {
  id: string;
  label: string;
  value: number;
}

@Component({
  selector: 'jp-doughnut-chart',
  imports: [JpButton, JpIcon],
  templateUrl: './doughnut-chart.html',
  styleUrl: './chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JpDoughnutChart {
  readonly id = input.required<string>();
  readonly label = input.required<string>();
  readonly description = input('');
  readonly segments = input<readonly JpDoughnutChartSegment[]>([]);
  readonly segmentLabel = input('');
  readonly valueLabel = input('');
  readonly locale = input('en-US');
  readonly formatOptions = input<Intl.NumberFormatOptions>({
    maximumFractionDigits: 2,
  });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly error = input('');
  readonly retry = output<void>();

  protected readonly messages = inject(JP_MESSAGES).chart;
  protected readonly segmentHeading = computed(
    () =>
      this.segmentLabel() ||
      (this.messages.segment ?? JP_DEFAULT_CHART_MESSAGES.segment),
  );
  protected readonly zeroTotalMessage =
    this.messages.zeroTotal ?? JP_DEFAULT_CHART_MESSAGES.zeroTotal;
  protected readonly formatter = computed(() =>
    createChartFormatter(this.locale(), this.formatOptions()),
  );
  protected readonly invalid = computed(() => {
    const segments = this.segments();
    if (
      !isChartLabel(this.id()) ||
      !isChartLabel(this.label()) ||
      !Array.isArray(segments) ||
      segments.length > 8
    )
      return true;

    const ids = new Set<string>();
    for (const segment of segments) {
      if (
        !segment ||
        !isChartLabel(segment.id) ||
        !isChartLabel(segment.label) ||
        ids.has(segment.id) ||
        !Number.isFinite(segment.value) ||
        segment.value < 0
      )
        return true;
      ids.add(segment.id);
    }
    return false;
  });
  protected readonly hasData = computed(
    () => !this.invalid() && this.segments().length > 0,
  );
  protected readonly maxValue = computed(() =>
    Math.max(...this.segments().map((segment) => segment.value)),
  );
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  protected readonly plot = injectChartPlot(this.canvas, (color) =>
    this.configure(color),
  );

  private configure(color: ChartColor): ChartConfiguration<'doughnut'> {
    const segments = this.segments();
    const maxValue = this.maxValue();
    const formatter = this.formatter();
    return {
      type: 'doughnut',
      data: {
        labels: segments.map(({ label }) => label),
        datasets: [
          {
            // Keep the sum in range while preserving each value's share of the circle.
            data: segments.map(({ value }) => value / maxValue),
            backgroundColor: segments.map((_, i) =>
              color('chart-series-' + (i + 1)),
            ),
            borderColor: color('surface-canvas'),
            borderWidth: 2,
          },
        ],
      },
      options: {
        animation: false,
        responsive: true,
        maintainAspectRatio: false,
        locale: formatter.resolvedOptions().locale,
        cutout: '65%',
        plugins: {
          tooltip: {
            callbacks: {
              label: ({ dataIndex }) => {
                const segment = segments[dataIndex];
                return segment.label + ': ' + formatter.format(segment.value);
              },
            },
          },
        },
      },
    };
  }
}
