import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideJpMessages } from '../../i18n';
import { JpDoughnutChart } from './doughnut-chart';

const mockImport = jest.fn();
const mockCreate = jest.fn();
const mockDestroy = jest.fn();
const mockGetChart = jest.fn();
jest.mock('chart.js', () => {
  mockImport();
  return {
    Chart: class {
      static register = jest.fn();
      static getChart = mockGetChart;
      ctx: unknown;
      constructor(canvas: unknown, config: unknown) {
        this.ctx = mockCreate(canvas, config);
      }
      destroy = mockDestroy;
    },
    DoughnutController: {},
    ArcElement: {},
    Tooltip: {},
  };
});

const segments = [
  { id: 'fastball', label: 'Fastball', value: 12 },
  { id: 'cutter', label: 'Cutter', value: 0 },
  { id: 'slider', label: 'Slider', value: 6 },
];

function setup(records: unknown = segments) {
  const fixture = TestBed.createComponent(JpDoughnutChart);
  fixture.componentRef.setInput('id', 'pitch-mix');
  fixture.componentRef.setInput('label', 'Pitch mix');
  fixture.componentRef.setInput('description', 'Pitches in the first inning');
  fixture.componentRef.setInput('segments', records);
  return fixture;
}

async function render(fixture: ComponentFixture<JpDoughnutChart>) {
  fixture.detectChanges();
  await new Promise((resolve) => setTimeout(resolve, 0));
  fixture.detectChanges();
  await fixture.whenStable();
}

describe('JpDoughnutChart', () => {
  beforeEach(() => {
    mockCreate.mockReset().mockReturnValue({});
    mockDestroy.mockClear();
    mockGetChart.mockReset();
  });

  it('keeps HTML inspection available when the first engine import fails and then recovers', async () => {
    mockImport.mockImplementationOnce(() => {
      throw new Error('Chunk unavailable');
    });
    const f = setup();
    await render(f);
    const element = f.nativeElement as HTMLElement;
    const table = element.querySelector('table');
    const summary = element.querySelector('summary');
    summary?.click();
    expect(element.querySelector('details')?.open).toBe(true);
    expect(table?.querySelectorAll('tbody tr')).toHaveLength(3);
    expect(element.querySelector('[role="status"]')?.textContent).toContain(
      'Chart unavailable',
    );
    expect(mockCreate).not.toHaveBeenCalled();

    element
      .querySelector('jp-button button')
      ?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await render(f);
    expect(element.querySelector('.plot')?.getAttribute('data-rendered')).toBe(
      'true',
    );
    expect(element.querySelector('table')).toBe(table);
    expect(element.querySelector('details')?.open).toBe(true);
    expect(element.querySelector('[role="status"]')).toBeNull();
  });

  it('plots eight segments without losing zero or overflowing the sum', async () => {
    const data = Array.from({ length: 8 }, (_, index) => ({
      id: String(index),
      label: 'Pitch ' + index,
      value: index === 0 ? 0 : Number.MAX_VALUE,
    }));
    const f = setup(data);
    f.componentRef.setInput('segmentLabel', 'Pitch type');
    f.componentRef.setInput('valueLabel', 'Pitches (count)');
    f.componentRef.setInput('formatOptions', { notation: 'scientific' });
    await render(f);
    const config = mockCreate.mock.calls.at(-1)?.[1];
    expect(config.type).toBe('doughnut');
    expect(config.options.animation).toBe(false);
    expect(config.data.datasets[0].data).toEqual([0, 1, 1, 1, 1, 1, 1, 1]);
    expect(config.data.datasets[0].backgroundColor).toHaveLength(8);
    expect(
      config.options.plugins.tooltip.callbacks.label({ dataIndex: 0 }),
    ).toBe('Pitch 0: 0E0');
    expect(
      config.options.plugins.tooltip.callbacks.label({ dataIndex: 7 }),
    ).toBe('Pitch 7: 1.798E308');
    const element = f.nativeElement as HTMLElement;
    expect(
      element.querySelector('canvas')?.getAttribute('aria-describedby'),
    ).toBe('pitch-mix-description');
    expect(element.querySelector('caption')?.textContent?.trim()).toBe(
      'Pitch mix',
    );
    expect(element.querySelector('thead')?.textContent).toContain(
      'Pitches (count)',
    );
    expect(element.querySelector('thead')?.textContent).toContain('Pitch type');
    expect(element.querySelectorAll('tbody tr')).toHaveLength(8);
    expect(
      element.querySelector('tbody tr:last-child td')?.textContent?.trim(),
    ).toBe('1.798E308');
  });

  it('keeps the localized all-zero table without creating a plot', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideJpMessages({
          chart: { segment: 'Lanzamiento', zeroTotal: 'Todos son cero' },
        }),
      ],
    });
    const f = setup(segments.map((segment) => ({ ...segment, value: 0 })));
    await render(f);
    expect(mockCreate).not.toHaveBeenCalled();
    expect(f.nativeElement.querySelector('canvas')).toBeNull();
    expect(f.nativeElement.textContent).toContain('Todos son cero');
    expect(f.nativeElement.querySelector('thead').textContent).toContain(
      'Lanzamiento',
    );
    expect(f.nativeElement.querySelectorAll('tbody td')).toHaveLength(3);
  });

  it.each(
    [
      null,
      [null],
      Array(1),
      [{ ...segments[0], id: ' ' }],
      [{ ...segments[0], label: '' }],
      [{ ...segments[0], value: -1 }],
      [{ ...segments[0], value: Infinity }],
      [segments[0], segments[0]],
      Array.from({ length: 9 }, (_, index) => ({
        ...segments[0],
        id: String(index),
      })),
    ].map((records) => [records]),
  )(
    'rejects invalid segments and can accept corrected data',
    async (records) => {
      const f = setup(records);
      await render(f);
      expect(f.nativeElement.querySelector('canvas')).toBeNull();
      expect(
        f.nativeElement.querySelector('[role="alert"]').textContent,
      ).toContain('Check chart');
      expect(mockCreate).not.toHaveBeenCalled();
      f.componentRef.setInput('segments', segments);
      await render(f);
      expect(f.nativeElement.querySelector('.plot').dataset.rendered).toBe(
        'true',
      );
    },
  );

  it('shows loading, application retry, refresh and empty states', async () => {
    const f = setup([]);
    const action = jest.fn();
    f.componentInstance.retry.subscribe(action);
    f.componentRef.setInput('loading', true);
    await render(f);
    expect(
      f.nativeElement.querySelector('[role="status"]').textContent,
    ).toContain('Loading chart');
    f.componentRef.setInput('loading', false);
    f.componentRef.setInput('error', 'Pitch data unavailable');
    await render(f);
    expect(
      f.nativeElement.querySelector('[role="alert"]').textContent,
    ).toContain('Pitch data unavailable');
    f.nativeElement.querySelector('jp-button button').click();
    expect(action).toHaveBeenCalledTimes(1);
    f.componentRef.setInput('error', '');
    await render(f);
    expect(f.nativeElement.textContent).toContain('No chart data');
    f.componentRef.setInput('segments', segments);
    f.componentRef.setInput('loading', true);
    await render(f);
    expect(
      f.nativeElement.querySelector('figure').getAttribute('aria-busy'),
    ).toBe('true');
    expect(f.nativeElement.querySelector('table')).toBeTruthy();
  });

  it('uses valid identity and draws only the latest data after a rapid update', async () => {
    const f = setup();
    f.componentRef.setInput('id', ' ');
    await render(f);
    expect(f.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
    f.componentRef.setInput('id', 'pitch-mix');
    f.componentRef.setInput('label', ' ');
    await render(f);
    expect(f.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
    f.componentRef.setInput('label', 'Pitch mix');
    f.detectChanges();
    f.componentRef.setInput('segments', [segments[2]]);
    await render(f);
    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(mockCreate.mock.calls[0][1].data.labels).toEqual(['Slider']);
  });

  it('cleans up a plot without a context and allows another render', async () => {
    mockCreate.mockReturnValueOnce(null);
    const f = setup();
    await render(f);
    expect(mockDestroy).toHaveBeenCalledTimes(1);
    expect(
      f.nativeElement.querySelector('[role="status"]').textContent,
    ).toContain('Chart unavailable');
    expect(f.nativeElement.querySelector('.plot').dataset.rendered).toBe(
      'false',
    );
    expect(f.nativeElement.querySelectorAll('tbody td')).toHaveLength(3);
    f.nativeElement.querySelector('jp-button button').click();
    await render(f);
    expect(f.nativeElement.querySelector('.plot').dataset.rendered).toBe(
      'true',
    );
  });
});
