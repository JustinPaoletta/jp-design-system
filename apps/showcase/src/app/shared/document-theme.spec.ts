import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { injectDocumentTheme } from './document-theme';

@Component({
  template: '{{ theme.mode() }} / {{ theme.accent() }} / {{ theme.density() }}',
})
class ThemeConsumer {
  readonly theme = injectDocumentTheme();
}

describe('document theme', () => {
  beforeEach(() => {
    document.documentElement.removeAttribute('data-jp-theme');
    document.documentElement.removeAttribute('data-jp-accent');
    document.documentElement.removeAttribute('data-jp-density');
    TestBed.configureTestingModule({ imports: [ThemeConsumer] });
  });

  afterEach(() => {
    document.documentElement.removeAttribute('data-jp-theme');
    document.documentElement.removeAttribute('data-jp-accent');
    document.documentElement.removeAttribute('data-jp-density');
  });

  it('uses the default theme when document attributes are absent', () => {
    const fixture = TestBed.createComponent(ThemeConsumer);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toBe('dark / gold / default');
  });

  it('reads theme attributes that are set before the consumer mounts', () => {
    document.documentElement.setAttribute('data-jp-theme', 'light');
    document.documentElement.setAttribute('data-jp-accent', 'cobalt');
    document.documentElement.setAttribute('data-jp-density', 'compact');
    const fixture = TestBed.createComponent(ThemeConsumer);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toBe('light / cobalt / compact');
  });

  it('updates the mounted consumer when attributes change or are removed', async () => {
    const fixture = TestBed.createComponent(ThemeConsumer);
    fixture.detectChanges();
    fixture.componentInstance.theme.setMode('light');
    expect(document.documentElement.getAttribute('data-jp-theme')).toBe(
      'light',
    );
    document.documentElement.setAttribute('data-jp-accent', 'neon');
    document.documentElement.setAttribute('data-jp-density', 'compact');
    await Promise.resolve();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toBe('light / neon / compact');

    document.documentElement.removeAttribute('data-jp-theme');
    document.documentElement.removeAttribute('data-jp-accent');
    document.documentElement.removeAttribute('data-jp-density');
    await Promise.resolve();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toBe('dark / gold / default');
  });

  it('uses the dark theme when the document value is invalid', () => {
    document.documentElement.setAttribute('data-jp-theme', 'system');
    const fixture = TestBed.createComponent(ThemeConsumer);
    fixture.detectChanges();

    expect(fixture.componentInstance.theme.mode()).toBe('dark');
  });

  it('stops observing document changes when the consumer is destroyed', async () => {
    const fixture = TestBed.createComponent(ThemeConsumer);
    fixture.detectChanges();
    const theme = fixture.componentInstance.theme;
    fixture.destroy();
    document.documentElement.setAttribute('data-jp-theme', 'light');
    document.documentElement.setAttribute('data-jp-accent', 'cobalt');
    document.documentElement.setAttribute('data-jp-density', 'compact');
    await Promise.resolve();
    expect(theme.mode()).toBe('dark');
    expect(theme.accent()).toBe('gold');
    expect(theme.density()).toBe('default');
  });
});
