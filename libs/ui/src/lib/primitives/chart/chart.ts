import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import type { ChartConfiguration } from 'chart.js';
import { JP_MESSAGES } from '../../i18n';
import { JpButton } from '../button/button';
import { JpSelect } from '../select/select';
import { JpIcon } from '../icon/icon';
import { createChartFormatter } from './chart-data';
import {
  CHART_POINT_STYLES,
  injectChartPlot,
  type ChartColor,
} from './chart-plot';
export interface JpChartSeries {
  id: string;
  label: string;
  values: readonly (number | null)[];
}
/** Optional Chart.js bar/line integration, with equivalent data controls. */
@Component({
  selector: 'jp-chart',
  imports: [FormsModule, JpButton, JpSelect, JpIcon, NgTemplateOutlet],
  templateUrl: './chart.html',
  styleUrl: './chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JpChart {
  readonly messages = inject(JP_MESSAGES).chart;
  readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  readonly id = input.required<string>();
  readonly label = input.required<string>();
  readonly description = input('');
  readonly controlsCollapsed = input(false, { transform: booleanAttribute });
  readonly type = input<'bar' | 'line'>('bar');
  readonly stacked = input(false, { transform: booleanAttribute });
  readonly labels = input<readonly string[]>([]);
  readonly categoryOptions = computed(() =>
    this.labels().map((label, index) => ({ value: String(index), label })),
  );
  readonly series = input<readonly JpChartSeries[]>([]);
  readonly locale = input('en-US');
  readonly formatOptions = input<Intl.NumberFormatOptions>({
    maximumFractionDigits: 2,
  });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly error = input('');
  readonly retry = output<void>();
  readonly hiddenSeries = model<readonly string[]>([]);
  readonly activeIndex = model(0);
  private readonly plot = injectChartPlot(this.canvas, (color) =>
    this.configure(color),
  );
  readonly engineError = this.plot.engineError;
  readonly rendered = this.plot.rendered;
  readonly forcedColors = this.plot.forcedColors;
  readonly invalid = computed(() => {
    const labels = this.labels(),
      series = this.series();
    return (
      !this.id().trim() ||
      !this.label().trim() ||
      !['bar', 'line'].includes(this.type()) ||
      labels.length > 500 ||
      series.length > 4 ||
      new Set(series.map((s) => s.id)).size !== series.length ||
      series.some(
        (s) =>
          !s.id.trim() ||
          !s.label.trim() ||
          s.values.length !== labels.length ||
          s.values.some((v) => v !== null && !Number.isFinite(v)),
      )
    );
  });
  readonly formatter = computed(() =>
    createChartFormatter(this.locale(), this.formatOptions()),
  );
  readonly visible = computed(() =>
    this.series().filter((s) => !this.hiddenSeries().includes(s.id)),
  );
  readonly index = computed(() =>
    Math.max(
      0,
      Math.min(
        this.labels().length - 1,
        Number.isFinite(this.activeIndex())
          ? Math.floor(this.activeIndex())
          : 0,
      ),
    ),
  );
  private configure(color: ChartColor): ChartConfiguration<'bar' | 'line'> {
    const labels = [...this.labels()];
    const allSeries = this.series();
    const series = this.visible();
    const type = this.type();
    const stacked = type === 'bar' && this.stacked();
    const formatter = this.formatter();
    return {
      type,
      data: {
        labels,
        datasets: series.map((s) => {
          const i = allSeries.findIndex((v) => v.id === s.id);
          const seriesColor = color('chart-series-' + (i + 1));
          return {
            label: s.label,
            data: [...s.values],
            backgroundColor:
              type === 'line' && /^#[\da-f]{6}$/i.test(seriesColor)
                ? seriesColor + '0c'
                : seriesColor,
            fill: type === 'line',
            borderColor: color('chart-series-' + (i + 1)),
            borderWidth: type === 'line' ? 2 : 0,
            borderRadius: type === 'bar' ? 4 : 0,
            borderDash: i ? [i * 3, 3] : [],
            pointStyle: CHART_POINT_STYLES[i],
            pointRadius: type === 'line' ? 2 : 4,
            tension: 0,
          };
        }),
      },
      options: {
        animation: false,
        responsive: true,
        maintainAspectRatio: false,
        locale: formatter.resolvedOptions().locale,
        plugins: {
          tooltip: {
            callbacks: {
              label: (context) =>
                (context.dataset.label ?? '') +
                ': ' +
                formatter.format(context.parsed.y ?? 0),
            },
          },
        },
        scales: {
          x: {
            stacked,
            ticks: { color: color('chart-axis') },
            grid: { display: false },
          },
          y: {
            stacked,
            beginAtZero: true,
            ticks: {
              color: color('chart-axis'),
              maxTicksLimit: 6,
              precision:
                formatter.resolvedOptions().style === 'decimal' &&
                formatter.resolvedOptions().maximumFractionDigits === 0
                  ? 0
                  : undefined,
              callback: (value) => formatter.format(Number(value)),
            },
            grid: { color: color('chart-grid') },
          },
        },
      },
    };
  }
  format(value: number | null | undefined): string {
    return value === null || value === undefined
      ? this.messages.missing
      : this.formatter().format(value);
  }
  toggle(id: string): void {
    const keys = new Set(this.hiddenSeries());
    if (keys.has(id)) keys.delete(id);
    else keys.add(id);
    this.hiddenSeries.set([...keys]);
  }
  inspect(value: string): void {
    this.activeIndex.set(Number(value));
  }
}
