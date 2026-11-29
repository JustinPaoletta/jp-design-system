import { TestBed } from '@angular/core/testing';
import { JpChart } from './chart';
import { provideJpMessages } from '../../i18n';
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
  BarController: {},
  LineController: {},
  BarElement: {},
  LineElement: {},
  PointElement: {},
  CategoryScale: {},
  LinearScale: {},
  Tooltip: {},
  Filler: {},
}));
const series = [
  { id: 'one', label: 'One', values: [10, null] },
  { id: 'two', label: 'Two', values: [20, 30] },
];
async function setup() {
  const f = TestBed.createComponent(JpChart);
  f.componentRef.setInput('id', 'chart-test');
  f.componentRef.setInput('label', 'Work');
  f.componentRef.setInput('labels', ['April', 'May']);
  f.componentRef.setInput('series', series);
  f.detectChanges();
  await new Promise((resolve) => setTimeout(resolve, 0));
  f.detectChanges();
  await f.whenStable();
  return f;
}
describe('JpChart', () => {
  beforeEach(() => {
    mockCreate.mockClear();
    mockDestroy.mockClear();
  });
  it('renders actual engine configuration without motion and exposes equivalent data', async () => {
    const f = await setup();
    const config = mockCreate.mock.calls.at(-1)?.[1];
    expect(config.options.animation).toBe(false);
    expect(config.options.scales.x.stacked).toBe(false);
    expect(config.options.scales.y.stacked).toBe(false);
    expect(config.options.scales.y.ticks.precision).toBeUndefined();
    expect(config.data.datasets).toHaveLength(2);
    expect(
      f.nativeElement.querySelector('canvas').getAttribute('aria-label'),
    ).toBe('Work');
    expect(f.nativeElement.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(f.nativeElement.textContent).toContain('No value');
    f.destroy();
    expect(mockDestroy).toHaveBeenCalled();
  });
  it('stacks only bars and preserves signed and missing source values', async () => {
    const f = await setup();
    f.componentRef.setInput('series', [
      { id: 'one', label: 'One', values: [10, null] },
      { id: 'two', label: 'Two', values: [-20, 30] },
    ]);
    f.componentRef.setInput('stacked', true);
    f.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await f.whenStable();
    const config = mockCreate.mock.calls.at(-1)?.[1];
    expect(config.options.scales.x.stacked).toBe(true);
    expect(config.options.scales.y.stacked).toBe(true);
    expect(
      config.data.datasets.map(({ data }: { data: unknown }) => data),
    ).toEqual([
      [10, null],
      [-20, 30],
    ]);
    expect(f.nativeElement.querySelector('tbody').textContent).toContain('-20');
    expect(f.nativeElement.querySelector('tbody').textContent).toContain(
      'No value',
    );

    f.componentInstance.toggle('two');
    f.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await f.whenStable();
    expect(mockCreate.mock.calls.at(-1)?.[1].data.datasets).toHaveLength(1);
    expect(f.nativeElement.querySelector('tbody').textContent).toContain('-20');
    f.componentRef.setInput('type', 'line');
    f.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await f.whenStable();
    expect(mockCreate.mock.calls.at(-1)?.[1].options.scales.y.stacked).toBe(
      false,
    );
  });
  it('keeps compact inspection controls in the native data disclosure', async () => {
    const f = await setup();
    f.componentRef.setInput('controlsCollapsed', true);
    f.componentRef.setInput('formatOptions', { maximumFractionDigits: 0 });
    f.componentRef.setInput('type', 'line');
    f.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 0));
    f.detectChanges();
    await f.whenStable();
    const details = f.nativeElement.querySelector('details');
    expect(details.querySelector('[role="combobox"]')).toBeTruthy();
    expect(details.querySelector('.legend')).toBeTruthy();
    expect(details.querySelector('table')).toBeTruthy();
    expect(details.open).toBe(false);
    expect(
      mockCreate.mock.calls.at(-1)?.[1].options.scales.y.ticks.precision,
    ).toBe(0);
    expect(mockCreate.mock.calls.at(-1)?.[1].options.animation).toBe(false);
    expect(mockCreate.mock.calls.at(-1)?.[1].data.datasets[0].fill).toBe(true);
  });
  it('keeps fractional axis ticks available for percentage formatting', async () => {
    const f = await setup();
    f.componentRef.setInput('formatOptions', {
      style: 'percent',
      maximumFractionDigits: 0,
    });
    f.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 0));
    f.detectChanges();
    await f.whenStable();
    expect(
      mockCreate.mock.calls.at(-1)?.[1].options.scales.y.ticks.precision,
    ).toBeUndefined();
    expect(f.componentInstance.format(0.12)).toBe('12%');
  });
  it('renders controlled legend visibility and can restore all series', async () => {
    const f = await setup();
    f.componentInstance.toggle('one');
    f.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 0));
    f.detectChanges();
    await f.whenStable();
    expect(f.componentInstance.visible().map((s) => s.id)).toEqual(['two']);
    f.componentInstance.toggle('two');
    f.detectChanges();
    expect(f.nativeElement.querySelector('canvas')).toBeNull();
    expect(f.nativeElement.textContent).toContain('All series are hidden');
    expect(f.nativeElement.textContent).not.toContain('No chart data');
    expect(f.nativeElement.querySelectorAll('tbody tr')).toHaveLength(2);
    f.componentInstance.toggle('one');
    f.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 0));
    f.detectChanges();
    await f.whenStable();
    expect(f.componentInstance.visible().map((s) => s.id)).toEqual(['one']);
  });
  it('inspects category with the themed select and formats values', async () => {
    const f = await setup();
    const select = f.nativeElement.querySelector('[role="combobox"]');
    select.click();
    f.detectChanges();
    const option = Array.from(
      f.nativeElement.querySelectorAll(
        '[role="option"]',
      ) as NodeListOf<HTMLElement>,
    ).find((item) => item.textContent?.trim() === 'May');
    option?.click();
    f.detectChanges();
    expect(f.componentInstance.index()).toBe(1);
    expect(f.nativeElement.querySelector('dl').textContent).toContain('30');
    expect(f.componentInstance.format(null)).toBe('No value');
    expect(f.componentInstance.format(undefined)).toBe('No value');
  });
  it('clamps invalid selected indices and falls back from invalid number format options', async () => {
    const f = await setup();
    f.componentInstance.activeIndex.set(Infinity);
    f.componentRef.setInput('locale', 'bad_locale');
    f.detectChanges();
    expect(f.componentInstance.index()).toBe(0);
    expect(f.componentInstance.format(1200)).toBe('1,200');
    f.componentInstance.activeIndex.set(99);
    expect(f.componentInstance.index()).toBe(1);
  });
  it('provides translated labels and state copy', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideJpMessages({
          chart: { missing: 'Sin valor', loading: 'Cargando' },
        }),
      ],
    });
    const f = await setup();
    expect(f.componentInstance.format(null)).toBe('Sin valor');
    const canvas = f.nativeElement.querySelector('canvas');
    f.componentRef.setInput('loading', true);
    f.detectChanges();
    expect(f.nativeElement.textContent).toContain('Cargando');
    expect(f.nativeElement.querySelector('canvas')).toBe(canvas);
    expect(f.nativeElement.querySelector('.legend button').disabled).toBe(true);
    f.componentRef.setInput('labels', []);
    f.componentRef.setInput('series', []);
    f.detectChanges();
    expect(f.nativeElement.querySelector('canvas')).toBeNull();
    expect(
      f.nativeElement.querySelector('[role="status"]').textContent,
    ).toContain('Cargando');
  });
  it('preserves data when the engine fails', async () => {
    const f = await setup();
    f.componentInstance.engineError.set(true);
    f.detectChanges();
    expect(f.nativeElement.textContent).toContain('Chart unavailable');
    expect(f.nativeElement.querySelectorAll('tbody tr')).toHaveLength(2);
  });
  it('renders error/retry and empty states', async () => {
    const f = await setup();
    const retry = jest.fn();
    f.componentInstance.retry.subscribe(retry);
    f.componentRef.setInput('error', 'Offline');
    f.detectChanges();
    f.nativeElement.querySelector('jp-button button').click();
    expect(retry).toHaveBeenCalled();
    f.componentRef.setInput('error', '');
    f.componentRef.setInput('labels', []);
    f.componentRef.setInput('series', []);
    f.detectChanges();
    expect(f.nativeElement.textContent).toContain('No chart data');
  });
  it.each(
    [
      [{ id: 'one', label: 'One', values: [1] }],
      [
        { id: 'one', label: 'One', values: [1, 2] },
        { id: 'one', label: 'Duplicate', values: [2, 3] },
      ],
      [{ id: 'one', label: 'One', values: [NaN, 2] }],
      [{ id: '', label: 'One', values: [1, 2] }],
      [{ id: 'one', label: '', values: [1, 2] }],
      Array.from({ length: 5 }, (_, i) => ({
        id: String(i),
        label: String(i),
        values: [1, 2],
      })),
    ].map((value) => [value]),
  )(
    'rejects unsafe series instead of silently misrepresenting data',
    async (value) => {
      const f = await setup();
      f.componentRef.setInput('series', value);
      f.detectChanges();
      expect(f.componentInstance.invalid()).toBe(true);
      expect(f.nativeElement.querySelector('canvas')).toBeNull();
    },
  );
  it('rejects oversized labels and invalid identity/type', async () => {
    const f = await setup();
    f.componentRef.setInput('labels', Array(501).fill('x'));
    f.detectChanges();
    expect(f.componentInstance.invalid()).toBe(true);
    f.componentRef.setInput('labels', ['April', 'May']);
    f.componentRef.setInput('id', ' ');
    f.detectChanges();
    expect(f.componentInstance.invalid()).toBe(true);
    f.componentRef.setInput('id', 'chart');
    f.componentRef.setInput('type', 'pie');
    f.detectChanges();
    expect(f.componentInstance.invalid()).toBe(true);
  });
  it('retains native data when chart construction fails', async () => {
    mockCreate.mockImplementationOnce(() => {
      throw new Error('No canvas context');
    });
    const f = await setup();
    expect(f.componentInstance.engineError()).toBe(true);
    expect(f.nativeElement.querySelectorAll('tbody tr')).toHaveLength(2);
  });
  it('does not construct an engine after teardown', async () => {
    const f = TestBed.createComponent(JpChart);
    f.componentRef.setInput('id', 'dispose-chart');
    f.componentRef.setInput('label', 'Dispose');
    f.componentRef.setInput('labels', ['April', 'May']);
    f.componentRef.setInput('series', series);
    f.detectChanges();
    f.destroy();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(mockCreate).not.toHaveBeenCalled();
  });
  it('recreates on explicit chart type changes', async () => {
    const f = await setup();
    f.componentRef.setInput('type', 'line');
    f.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 0));
    f.detectChanges();
    await f.whenStable();
    expect(mockCreate.mock.calls.at(-1)?.[1].type).toBe('line');
  });

  it.each([
    ['data-jp-theme', 'light'],
    ['data-jp-accent', 'cobalt'],
  ])('resolves new canvas colors when %s changes', async (attribute, value) => {
    const styles = document.createElement('style');
    styles.textContent = `
      [data-test-chart-colors] { --jp-color-chart-series-2: teal; }
      html[${attribute}="${value}"] [data-test-chart-colors] {
        --jp-color-chart-series-2: navy;
        --jp-color-chart-axis: black;
        --jp-color-chart-grid: gray;
      }
    `;
    document.head.append(styles);
    try {
      const f = await setup();
      f.nativeElement.setAttribute('data-test-chart-colors', '');
      f.componentInstance.toggle('one');
      f.componentInstance.inspect('1');
      f.detectChanges();
      await new Promise((resolve) => setTimeout(resolve, 0));
      f.detectChanges();
      await f.whenStable();
      expect(mockCreate.mock.calls.at(-1)?.[1].data.datasets).toEqual([
        expect.objectContaining({ label: 'Two', borderColor: 'teal' }),
      ]);

      const renderCount = mockCreate.mock.calls.length;
      document.documentElement.setAttribute(attribute, value);
      await new Promise((resolve) => setTimeout(resolve, 0));
      f.detectChanges();
      await new Promise((resolve) => setTimeout(resolve, 0));
      f.detectChanges();
      await f.whenStable();

      expect(mockCreate.mock.calls.length).toBeGreaterThan(renderCount);
      const config = mockCreate.mock.calls.at(-1)?.[1];
      expect(config.data.datasets).toEqual([
        expect.objectContaining({ label: 'Two', borderColor: 'navy' }),
      ]);
      expect(config.options.scales.x.ticks.color).toBe('black');
      expect(config.options.scales.y.grid.color).toBe('gray');
      expect(f.componentInstance.index()).toBe(1);
      expect(f.nativeElement.querySelectorAll('tbody tr')).toHaveLength(2);
    } finally {
      document.documentElement.removeAttribute(attribute);
      styles.remove();
    }
  });
});
