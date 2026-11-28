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
      'chevron-right',
      'chevron-start',
      'panel-start',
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
});
