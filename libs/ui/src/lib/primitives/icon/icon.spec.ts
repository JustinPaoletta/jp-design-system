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
    const path = fixture.nativeElement.querySelector('path') as SVGPathElement;
    const renderedPaths: Record<string, string | null> = {};

    for (const name of Object.keys(JP_ICON_PATHS)) {
      fixture.componentRef.setInput('name', name);
      fixture.detectChanges();
      renderedPaths[name] = path.getAttribute('d');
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
      expect(svg.querySelectorAll('path')).toHaveLength(1);
      expect(svg.querySelector('path')?.getAttribute('fill')).toBe(
        'currentColor',
      );
      expect(svg.querySelector('path')?.getAttribute('d')).not.toBe(
        JP_ICON_PATHS[name],
      );

      fixture.componentRef.setInput('variant', 'two-tone');
      fixture.detectChanges();
      const paths = svg.querySelectorAll('path');
      expect(paths).toHaveLength(2);
      expect(paths[1].classList.contains('secondary-tone')).toBe(true);
      expect(paths[1].getAttribute('d')).toBeTruthy();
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
    expect(svg.querySelector('path')?.getAttribute('d')).not.toBe(
      JP_ICON_PATHS.calendar,
    );
    expect(svg.querySelector('.secondary-tone')).toBeNull();
    fixture.componentRef.setInput('name', 'arrow-start');
    fixture.detectChanges();
    expect(svg.querySelector('path')?.getAttribute('d')).toBe(
      JP_ICON_PATHS['arrow-start'],
    );

    fixture.componentRef.setInput('variant', 'two-tone');
    fixture.detectChanges();
    const secondary = svg.querySelector<SVGPathElement>('.secondary-tone');
    expect(svg.classList.contains('directional')).toBe(true);
    expect(secondary?.style.getPropertyValue('--jp-icon-tone-override')).toBe(
      overrideColor,
    );
    expect(
      svg
        .querySelector<SVGPathElement>('path')
        ?.style.getPropertyValue('--jp-icon-tone-override'),
    ).toBe('');
    fixture.componentRef.setInput('accentColor', null);
    fixture.detectChanges();
    expect(secondary?.style.getPropertyValue('--jp-icon-tone-override')).toBe(
      '',
    );
  });
});
