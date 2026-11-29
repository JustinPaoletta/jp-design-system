import { Component } from '@angular/core';
import {
  JpDoughnutChart,
  type JpDoughnutChartSegment,
  JpScatterChart,
  type JpScatterChartSeries,
} from '@jp-design-system/ui';

@Component({
  selector: 'jp-ssr-dashboard-charts',
  imports: [JpDoughnutChart, JpScatterChart],
  template: `
    <jp-doughnut-chart
      id="ssr-pitch-mix"
      label="Pitch mix"
      description="Sample counts by pitch type."
      segmentLabel="Pitch type"
      valueLabel="Pitches (count)"
      [segments]="segments"
    />
    <jp-scatter-chart
      id="ssr-batted-balls"
      label="Batted balls"
      description="Sample hitting readings."
      xAxisLabel="Exit velocity (mph)"
      yAxisLabel="Launch angle (degrees)"
      [series]="series"
    />
  `,
})
export class Fixture {
  readonly segments: readonly JpDoughnutChartSegment[] = [
    { id: 'fastball', label: 'Fastball', value: 12 },
    { id: 'slider', label: 'Slider', value: 5 },
    { id: 'splitter', label: 'Splitter', value: 0 },
  ];

  readonly series: readonly JpScatterChartSeries[] = [
    { id: 'practice', label: 'Rays hitters', points: [{ x: 92.5, y: -3.5 }] },
  ];
}
