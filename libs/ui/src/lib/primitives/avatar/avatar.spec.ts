import { TestBed } from '@angular/core/testing';
import { JpAvatar } from './avatar';

describe('JpAvatar', () => {
  async function mount(inputs: Record<string, unknown>) {
    await TestBed.configureTestingModule({
      imports: [JpAvatar],
    }).compileComponents();
    const fixture = TestBed.createComponent(JpAvatar);
    for (const [key, value] of Object.entries(inputs))
      fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    return fixture;
  }
  it.each([
    [32, true],
    [0, false],
  ] as const)(
    'recovers a completed photo with width %s without another event',
    async (naturalWidth, loaded) => {
      const complete = jest
        .spyOn(HTMLImageElement.prototype, 'complete', 'get')
        .mockReturnValue(true);
      const width = jest
        .spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get')
        .mockReturnValue(naturalWidth);
      try {
        const fixture = await mount({
          name: 'Ada Lovelace',
          src: '/photo.png',
        });
        expect(fixture.componentInstance.loaded()).toBe(loaded);
        expect(fixture.componentInstance.failed()).toBe(!loaded);
      } finally {
        complete.mockRestore();
        width.mockRestore();
      }
    },
  );

  it('names the identity and falls back to initials on failed images, then retries a new URL', async () => {
    const f = await mount({ name: 'Ada Lovelace', src: '/broken.png' });
    const img = f.nativeElement.querySelector('img') as HTMLImageElement;
    expect(img.alt).toBe('');
    expect(
      f.nativeElement.querySelector('[role=img]').getAttribute('aria-label'),
    ).toBe('Ada Lovelace');
    img.dispatchEvent(new Event('error'));
    f.detectChanges();
    expect(f.nativeElement.querySelector('img')).toBeNull();
    expect(f.nativeElement.textContent).toContain('AL');
    f.componentRef.setInput('src', '/new.png');
    f.detectChanges();
    expect(f.nativeElement.querySelector('img')).not.toBeNull();
  });
  it('handles single names, whitespace, Unicode, and empty initials without inventing an identity', async () => {
    const f = await mount({ name: '  李  ' });
    expect(f.componentInstance.initials()).toBe('李');
    f.componentRef.setInput('name', '');
    f.detectChanges();
    expect(f.componentInstance.initials()).toBe('');
  });
  it('keeps initials visible while a photo loads and ignores events from a replaced image', async () => {
    const f = await mount({ name: 'Shane Baz', src: '/first.jpg' });
    const first = f.nativeElement.querySelector('img') as HTMLImageElement;
    expect(
      f.nativeElement.querySelector('[role=img]').getAttribute('aria-busy'),
    ).toBe('true');
    expect(f.nativeElement.textContent).toContain('SB');
    expect(first.classList.contains('loaded')).toBe(false);
    f.componentRef.setInput('src', '/second.jpg');
    f.detectChanges();
    const second = f.nativeElement.querySelector('img') as HTMLImageElement;
    expect(second).not.toBe(first);
    first.dispatchEvent(new Event('error'));
    first.dispatchEvent(new Event('load'));
    f.detectChanges();
    expect(f.componentInstance.failed()).toBe(false);
    expect(f.componentInstance.loaded()).toBe(false);
    second.dispatchEvent(new Event('load'));
    f.detectChanges();
    expect(second.classList.contains('loaded')).toBe(true);
    expect(
      f.nativeElement.querySelector('[role=img]').hasAttribute('aria-busy'),
    ).toBe(false);
  });
});
