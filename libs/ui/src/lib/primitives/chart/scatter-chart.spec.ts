import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { JpScatterChart, type JpScatterChartSeries } from './scatter-chart';

const mockCreate = jest.fn();
const mockDestroy = jest.fn();
jest.mock('chart.js', () => ({
  Chart: class {
    static register = jest.fn();
    static getChart = jest.fn();
    ctx = {};
    constructor(canvas: unknown, config: unknown) {
      mockCreate(canvas, config);
    }
    destroy = mockDestroy;
  },
  ScatterController: {},
  PointElement: {},
  LinearScale: {},
  Tooltip: {},
}));

const series: readonly JpScatterChartSeries[] = [
  {
    id: 'rays',
    label: 'Rays',
    points: [
      { x: 97.25, y: 0 },
      { x: 97.25, y: -8 },
      { x: 88, y: 12 },
    ],
  },
  { id: 'guardians', label: 'Guardians', points: [{ x: 90.25, y: 2.1 }] },
];

function setup(records: unknown = series) {
  const fixture = TestBed.createComponent(JpScatterChart);
  fixture.componentRef.setInput('id', 'batted-balls');
  fixture.componentRef.setInput('label', 'Batted balls');
  fixture.componentRef.setInput('xAxisLabel', 'Exit velocity (mph)');
  fixture.componentRef.setInput('yAxisLabel', 'Launch angle (degrees)');
  fixture.componentRef.setInput('series', records);
  return fixture;
}

async function render(fixture: ComponentFixture<JpScatterChart>) {
  fixture.detectChanges();
  await new Promise((resolve) => setTimeout(resolve, 0));
  fixture.detectChanges();
  await fixture.whenStable();
}

describe('JpScatterChart', () => {
  beforeEach(() => {
    mockCreate.mockReset();
    mockDestroy.mockClear();
  });

  it('shows all coordinates and units in input order with consistent locale formatting', async () => {
    const f = setup([
      ...series,
      { id: 'empty', label: 'Empty series', points: [] },
    ]);
    f.componentRef.setInput('locale', 'de-DE');
    f.componentRef.setInput('description', 'Fair balls in Game 6');
    await render(f);
    const element = f.nativeElement as HTMLElement;
    const config = mockCreate.mock.calls.at(-1)?.[1];
    expect(config.type).toBe('scatter');
    expect(config.options.animation).toBe(false);
    expect(config.options.scales.x.title.text).toBe('Exit velocity (mph)');
    expect(config.options.scales.y.title.text).toBe('Launch angle (degrees)');
    expect(config.options.scales.x.ticks.callback(97.25)).toBe('97,25');
    const dataset = config.data.datasets[0];
    expect(dataset.data).toEqual(series[0].points);
    expect(dataset.data).not.toBe(series[0].points);
    expect(dataset.data[0]).not.toBe(series[0].points[0]);
    expect(dataset.showLine).toBe(false);
    expect(
      config.options.plugins.tooltip.callbacks.label({
        dataset,
        parsed: { x: 97.25, y: 0 },
      }),
    ).toEqual([
      'Rays',
      'Exit velocity (mph): 97,25',
      'Launch angle (degrees): 0',
    ]);
    expect(
      element.querySelector('canvas')?.getAttribute('aria-describedby'),
    ).toBe('batted-balls-description');
    expect(element.querySelector('caption')?.textContent?.trim()).toBe(
      'Batted balls',
    );
    expect(
      Array.from(element.querySelectorAll('thead th'), (heading) =>
        heading.textContent?.trim(),
      ),
    ).toEqual(['Series', 'Exit velocity (mph)', 'Launch angle (degrees)']);
    expect(
      Array.from(element.querySelectorAll('tbody td'), (cell) =>
        cell.textContent?.trim(),
      ),
    ).toEqual(['97,25', '0', '97,25', '-8', '88', '12', '90,25', '2,1']);
    expect(element.querySelectorAll('.chart-key li')).toHaveLength(2);
  });

  it('renders the four-series 500-point boundary with all native rows', async () => {
    const data = Array.from({ length: 4 }, (_, seriesIndex) => ({
      id: String(seriesIndex),
      label: 'Club ' + seriesIndex,
      points: Array.from({ length: 125 }, (_, pointIndex) => ({
        x: pointIndex,
        y: seriesIndex,
      })),
    }));
    const f = setup(data);
    await render(f);
    const config = mockCreate.mock.calls.at(-1)?.[1];
    expect(
      config.data.datasets.map(
        ({ pointStyle }: { pointStyle: string }) => pointStyle,
      ),
    ).toEqual(['circle', 'rect', 'triangle', 'rectRot']);
    expect(f.nativeElement.querySelectorAll('tbody tr')).toHaveLength(500);
    expect(
      f.nativeElement.querySelector('tbody tr:last-child th').textContent,
    ).toBe('Club 3');
  });

  it.each(
    [
      null,
      [null],
      Array(1),
      [{ ...series[0], id: '' }],
      [{ ...series[0], label: ' ' }],
      [{ ...series[0], points: null }],
      [{ ...series[0], points: [null] }],
      [{ ...series[0], points: [{ x: NaN, y: 0 }] }],
      [{ ...series[0], points: [{ x: 0, y: Infinity }] }],
      [series[0], series[0]],
      Array.from({ length: 5 }, (_, index) => ({
        ...series[0],
        id: String(index),
      })),
      [
        { ...series[0], points: Array(499).fill({ x: 1, y: 2 }) },
        {
          ...series[1],
          points: [
            { x: 1, y: 2 },
            { x: 2, y: 3 },
          ],
        },
      ],
    ].map((records) => [records]),
  )('rejects invalid and oversized series', async (records) => {
    const f = setup(records);
    await render(f);
    expect(f.nativeElement.querySelector('canvas')).toBeNull();
    expect(
      f.nativeElement.querySelector('[role="alert"]').textContent,
    ).toContain('Check chart');
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('shows invalid axes, empty, loading and recoverable application error states', async () => {
    const f = setup([{ ...series[0], points: [] }]);
    const action = jest.fn();
    f.componentInstance.retry.subscribe(action);
    await render(f);
    expect(f.nativeElement.textContent).toContain('No chart data');
    f.componentRef.setInput('id', ' ');
    await render(f);
    expect(f.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
    f.componentRef.setInput('id', 'batted-balls');
    f.componentRef.setInput('label', '');
    await render(f);
    expect(f.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
    f.componentRef.setInput('label', 'Batted balls');
    f.componentRef.setInput('xAxisLabel', '');
    await render(f);
    expect(f.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
    f.componentRef.setInput('xAxisLabel', 'Exit velocity (mph)');
    f.componentRef.setInput('yAxisLabel', ' ');
    await render(f);
    expect(f.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
    f.componentRef.setInput('loading', true);
    await render(f);
    expect(
      f.nativeElement.querySelector('[role="status"]').textContent,
    ).toContain('Loading chart');
    f.componentRef.setInput('loading', false);
    f.componentRef.setInput('error', 'Batted-ball data unavailable');
    await render(f);
    f.nativeElement.querySelector('jp-button button').click();
    expect(action).toHaveBeenCalledTimes(1);
    f.componentRef.setInput('yAxisLabel', 'Launch angle (degrees)');
    f.componentRef.setInput('series', series);
    f.componentRef.setInput('error', '');
    f.componentRef.setInput('loading', true);
    await render(f);
    expect(
      f.nativeElement.querySelector('figure').getAttribute('aria-busy'),
    ).toBe('true');
    expect(f.nativeElement.querySelector('table')).toBeTruthy();
  });

  it('shows the full table when the engine fails and restores its canvas on retry', async () => {
    mockCreate.mockImplementationOnce(() => {
      throw new Error('No engine');
    });
    const f = setup();
    await render(f);
    expect(
      f.nativeElement.querySelector('[role="status"]').textContent,
    ).toContain('Chart unavailable');
    expect(f.nativeElement.querySelectorAll('tbody tr')).toHaveLength(4);
    f.nativeElement.querySelector('jp-button button').click();
    await render(f);
    expect(f.nativeElement.querySelector('.plot').dataset.rendered).toBe(
      'true',
    );
  });

  it('refreshes canvas colors for theme and accent changes outside nested shadow roots', async () => {
    const fixture = setup();
    const chart = fixture.nativeElement as HTMLElement;
    const root = document.documentElement;
    const originalTheme = root.getAttribute('data-jp-theme');
    const outerHost = document.body.appendChild(document.createElement('div'));
    const outerRoot = outerHost.attachShadow({ mode: 'open' });
    const innerHost = outerRoot.appendChild(document.createElement('div'));
    innerHost.attachShadow({ mode: 'open' }).append(chart);

    // JSDOM does not compute CSS custom property inheritance across shadow roots.
    const getStyle = window.getComputedStyle.bind(window);
    let token = '#FFC857';
    const style = jest
      .spyOn(window, 'getComputedStyle')
      .mockImplementation((element, pseudo) => {
        const computed = getStyle(element, pseudo);
        if (element === chart)
          computed.setProperty('--jp-color-chart-series-1', token);
        return computed;
      });
    const seriesColor = () =>
      mockCreate.mock.calls.at(-1)?.[1].data.datasets[0].backgroundColor;

    try {
      root.setAttribute('data-jp-theme', 'dark');
      await render(fixture);
      expect(seriesColor()).toBe('#FFC857');

      token = '#825400';
      root.setAttribute('data-jp-theme', 'light');
      await render(fixture);
      expect(seriesColor()).toBe('#825400');

      token = '#2867C7';
      outerHost.setAttribute('data-jp-accent', 'cobalt');
      await render(fixture);
      expect(seriesColor()).toBe('#2867C7');
    } finally {
      fixture.destroy();
      outerHost.remove();
      style.mockRestore();
      if (originalTheme === null) root.removeAttribute('data-jp-theme');
      else root.setAttribute('data-jp-theme', originalTheme);
    }
  });

  it('opens the full table in forced colors and restores rendering when the mode ends', async () => {
    let change: (() => void) | undefined;
    const media = {
      matches: true,
      addEventListener: jest.fn((_event: string, listener: () => void) => {
        change = listener;
      }),
      removeEventListener: jest.fn(),
    };
    const original = Object.getOwnPropertyDescriptor(window, 'matchMedia');
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: jest.fn(() => media),
    });
    try {
      const f = setup();
      await render(f);
      expect(mockCreate).not.toHaveBeenCalled();
      expect(f.nativeElement.querySelector('details').open).toBe(true);
      expect(f.nativeElement.querySelectorAll('tbody tr')).toHaveLength(4);
      media.matches = false;
      change?.();
      await render(f);
      expect(f.nativeElement.querySelector('.plot').dataset.rendered).toBe(
        'true',
      );
      f.destroy();
      expect(media.removeEventListener).toHaveBeenCalledWith('change', change);
      expect(mockDestroy).toHaveBeenCalledTimes(1);
    } finally {
      if (original) Object.defineProperty(window, 'matchMedia', original);
      else Reflect.deleteProperty(window, 'matchMedia');
    }
  });
});
