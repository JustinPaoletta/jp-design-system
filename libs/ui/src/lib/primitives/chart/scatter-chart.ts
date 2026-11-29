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
import { JpButton } from '../button/button';
import { JpIcon } from '../icon/icon';
import { createChartFormatter, isChartLabel } from './chart-data';
import {
  CHART_POINT_STYLES,
  injectChartPlot,
  type ChartColor,
} from './chart-plot';

export interface JpScatterChartPoint {
  x: number;
  y: number;
}

export interface JpScatterChartSeries {
  id: string;
  label: string;
  points: readonly JpScatterChartPoint[];
}

@Component({
  selector: 'jp-scatter-chart',
  imports: [JpButton, JpIcon],
  templateUrl: './scatter-chart.html',
  styleUrl: './chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JpScatterChart {
  readonly id = input.required<string>();
  readonly label = input.required<string>();
  readonly description = input('');
  readonly xAxisLabel = input.required<string>();
  readonly yAxisLabel = input.required<string>();
  readonly series = input<readonly JpScatterChartSeries[]>([]);
  readonly locale = input('en-US');
  readonly formatOptions = input<Intl.NumberFormatOptions>({
    maximumFractionDigits: 2,
  });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly error = input('');
  readonly retry = output<void>();

  protected readonly messages = inject(JP_MESSAGES).chart;
  protected readonly pointStyles = CHART_POINT_STYLES;
  protected readonly formatter = computed(() =>
    createChartFormatter(this.locale(), this.formatOptions()),
  );
  protected readonly invalid = computed(() => {
    const series = this.series();
    if (
      !isChartLabel(this.id()) ||
      !isChartLabel(this.label()) ||
      !isChartLabel(this.xAxisLabel()) ||
      !isChartLabel(this.yAxisLabel()) ||
      !Array.isArray(series) ||
      series.length > 4
    )
      return true;

    const ids = new Set<string>();
    let count = 0;
    for (const item of series) {
      if (
        !item ||
        !isChartLabel(item.id) ||
        !isChartLabel(item.label) ||
        ids.has(item.id) ||
        !Array.isArray(item.points)
      )
        return true;
      count += item.points.length;
      if (count > 500) return true;
      for (const point of item.points) {
        if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y))
          return true;
      }
      ids.add(item.id);
    }
    return false;
  });
  protected readonly hasData = computed(
    () =>
      !this.invalid() && this.series().some(({ points }) => points.length > 0),
  );
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  protected readonly plot = injectChartPlot(this.canvas, (color) =>
    this.configure(color),
  );

  private configure(color: ChartColor): ChartConfiguration<'scatter'> {
    const formatter = this.formatter();
    const xLabel = this.xAxisLabel();
    const yLabel = this.yAxisLabel();
    const axisColor = color('chart-axis');
    const axis = (text: string) => ({
      type: 'linear' as const,
      title: { display: true, text, color: axisColor },
      ticks: {
        color: axisColor,
        maxTicksLimit: 6,
        callback: (value: number | string) => formatter.format(Number(value)),
      },
      grid: { color: color('chart-grid') },
    });
    return {
      type: 'scatter',
      data: {
        datasets: this.series().map(({ label, points }, index) => {
          const seriesColor = color('chart-series-' + (index + 1));
          return {
            label,
            data: points.map(({ x, y }) => ({ x, y })),
            showLine: false,
            pointStyle: CHART_POINT_STYLES[index],
            pointRadius: 4,
            pointHoverRadius: 6,
            backgroundColor: seriesColor,
            borderColor: seriesColor,
          };
        }),
      },
      options: {
        animation: false,
        responsive: true,
        maintainAspectRatio: false,
        locale: formatter.resolvedOptions().locale,
        scales: { x: axis(xLabel), y: axis(yLabel) },
        plugins: {
          tooltip: {
            callbacks: {
              label: ({ dataset, parsed }) => [
                dataset.label ?? '',
                xLabel + ': ' + formatter.format(parsed.x ?? 0),
                yLabel + ': ' + formatter.format(parsed.y ?? 0),
              ],
            },
          },
        },
      },
    };
  }
}
