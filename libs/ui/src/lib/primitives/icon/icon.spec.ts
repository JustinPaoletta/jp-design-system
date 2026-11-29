import { TestBed } from '@angular/core/testing';
import { JpIcon, JP_ICON_PATHS, type JpIconName } from './icon';

describe('JpIcon', () => {
  async function mount(name: JpIconName) {
    await TestBed.configureTestingModule({
      imports: [JpIcon],
    }).compileComponents();
    const fixture = TestBed.createComponent(JpIcon);
    fixture.componentRef.setInput('name', name);
    fixture.detectChanges();
    return fixture;
  }

  it('renders the path for each registered name', async () => {
    const fixture = await mount('check');
    const svg = fixture.nativeElement.querySelector('svg') as SVGSVGElement;
    const renderedPaths: Record<string, string | null> = {};

    for (const name of Object.keys(JP_ICON_PATHS)) {
      fixture.componentRef.setInput('name', name);
      fixture.detectChanges();
      renderedPaths[name] = Array.from(svg.querySelectorAll('path'), (path) =>
        path.getAttribute('d'),
      ).join(' ');
    }
    expect(renderedPaths).toEqual(JP_ICON_PATHS);
  });

  it('marks only logical horizontal glyphs and the original right chevron for mirroring', async () => {
    const fixture = await mount('chevron-right');
    const svg = fixture.nativeElement.querySelector('svg') as SVGSVGElement;
    const mirrored: string[] = [];

    for (const name of Object.keys(JP_ICON_PATHS)) {
      fixture.componentRef.setInput('name', name);
      fixture.detectChanges();
      if (svg.classList.contains('directional')) mirrored.push(name);
    }
    expect(mirrored.sort()).toEqual([
      'arrow-end',
      'arrow-start',
      'chevron-end',
      'chevron-right',
      'chevron-start',
      'chevrons-end',
      'chevrons-start',
      'log-in',
      'log-out',
      'panel-start',
      'redo',
      'undo',
    ]);
  });

  it('keeps the shared SVG geometry and all three size tokens', async () => {
    const fixture = await mount('calendar');
    const svg = fixture.nativeElement.querySelector('svg') as SVGSVGElement;
    expect(svg.getAttribute('viewBox')).toBe('0 0 16 16');
    expect(svg.getAttribute('stroke')).toBe('currentColor');
    expect(svg.getAttribute('stroke-width')).toBe('1.5');
    expect(svg.getAttribute('stroke-linecap')).toBe('round');
    expect(svg.getAttribute('stroke-linejoin')).toBe('round');
    expect(svg.getAttribute('fill')).toBe('none');
    expect(svg.getAttribute('focusable')).toBe('false');
    expect(svg.style.width).toBe('var(--jp-size-icon-lg)');
    expect(svg.style.height).toBe('var(--jp-size-icon-lg)');

    for (const size of ['sm', 'md', 'lg'] as const) {
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      expect(svg.style.width).toBe(`var(--jp-size-icon-${size})`);
      expect(svg.style.height).toBe(`var(--jp-size-icon-${size})`);
    }
  });

  it('keeps decorative glyphs silent and exposes a single name for meaningful glyphs', async () => {
    const fixture = await mount('check');
    const svg = fixture.nativeElement.querySelector('svg') as SVGSVGElement;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('role')).toBeNull();
    expect(svg.getAttribute('aria-label')).toBeNull();

    fixture.componentRef.setInput('label', 'Complete');
    fixture.detectChanges();
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toBe('Complete');
    expect(svg.hasAttribute('aria-hidden')).toBe(false);
  });

  it('supports a filled silhouette and a second tone for every icon', async () => {
    const fixture = await mount('check');
    const svg = fixture.nativeElement.querySelector('svg') as SVGSVGElement;
    for (const name of Object.keys(JP_ICON_PATHS) as JpIconName[]) {
      fixture.componentRef.setInput('name', name);
      fixture.componentRef.setInput('variant', 'solid');
      fixture.detectChanges();
      const silhouette = Array.from(svg.querySelectorAll('path'));
      expect(silhouette.length).toBeGreaterThan(0);
      expect(
        silhouette.every(
          (path) =>
            path.getAttribute('fill') === 'currentColor' &&
            path.getAttribute('stroke') === 'none',
        ),
      ).toBe(true);

      fixture.componentRef.setInput('variant', 'two-tone');
      fixture.detectChanges();
      expect(
        svg.querySelector('.secondary-tone')?.getAttribute('d'),
      ).toBeTruthy();
    }
  });

  it('applies a color override only to the second tone and removes it on reset', async () => {
    const fixture = await mount('calendar');
    const svg = fixture.nativeElement.querySelector('svg') as SVGSVGElement;
    fixture.componentRef.setInput('variant', 'soft-outline');
    const overrideColor = '#7CA7FF'; // jp-allow-color-literal
    fixture.componentRef.setInput('accentColor', overrideColor);
    fixture.detectChanges();
    expect(svg.getAttribute('stroke-width')).toBe('1.65');
    const page = svg.querySelector('g[opacity]');
    expect(page?.getAttribute('opacity')).toBe('0.14');
    expect(page?.getAttribute('fill')).toBe('currentColor');
    expect(page?.getAttribute('stroke')).toBe('none');
    expect(svg.querySelector('[stroke-opacity], .secondary-tone')).toBeNull();
    expect(svg.hasAttribute('opacity')).toBe(false);
    expect(svg.querySelectorAll(':scope > path').length).toBeGreaterThan(0);
    fixture.componentRef.setInput('name', 'arrow-start');
    fixture.detectChanges();
    expect(svg.querySelector('g[opacity]')).toBeNull();

    fixture.componentRef.setInput('variant', 'two-tone');
    fixture.detectChanges();
    const secondary = svg.querySelector<SVGPathElement>('.secondary-tone');
    expect(svg.classList.contains('directional')).toBe(true);
    expect(secondary?.style.getPropertyValue('--jp-icon-tone-override')).toBe(
      overrideColor,
    );
    fixture.componentRef.setInput('name', 'calendar');
    fixture.detectChanges();
    expect(
      svg
        .querySelector<SVGPathElement>('path:not(.secondary-tone)')
        ?.style.getPropertyValue('--jp-icon-tone-override'),
    ).toBe('');
    fixture.componentRef.setInput('accentColor', null);
    fixture.detectChanges();
    expect(
      svg
        .querySelector<SVGPathElement>('.secondary-tone')
        ?.style.getPropertyValue('--jp-icon-tone-override'),
    ).toBe('');
  });
});
