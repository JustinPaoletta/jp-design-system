import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { JP_ICON_PATHS } from '../icon/icon';
import { JpRatingDisplay } from './rating-display';

describe('JpRatingDisplay', () => {
  async function mount() {
    await TestBed.configureTestingModule({
      imports: [JpRatingDisplay],
      providers: [{ provide: LOCALE_ID, useValue: 'de' }],
    }).compileComponents();
    const fixture = TestBed.createComponent(JpRatingDisplay);
    const root: HTMLElement = fixture.nativeElement;
    const fills = () =>
      Array.from(
        root.querySelectorAll<HTMLElement>('.fill'),
        (star) => star.style.inlineSize,
      );
    return { fixture, root, fills };
  }

  it('renders a fractional score with one localized accessible name', async () => {
    const { fixture, root, fills } = await mount();
    fixture.componentRef.setInput('value', 3.5);
    fixture.componentRef.setInput('label', 'Ballpark rating');
    fixture.detectChanges();

    expect(fills()).toEqual(['100%', '100%', '100%', '50%', '0%']);
    expect(root.getAttribute('role')).toBe('img');
    expect(root.getAttribute('aria-label')).toBe(
      'Ballpark rating, 3,5 out of 5 stars',
    );
    expect(root.querySelector('.stars')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
    expect(root.querySelector('path')?.getAttribute('d')).toBe(
      JP_ICON_PATHS.star,
    );
    expect(root.querySelector('input, button, [tabindex]')).toBeNull();
  });

  it('keeps the empty score distinct from zero and clamps bounds', async () => {
    const { fixture, root, fills } = await mount();
    fixture.detectChanges();
    expect(root.textContent?.trim()).toBe('Not rated');
    expect(root.getAttribute('aria-label')).toBe('Not rated');
    expect(fills()).toEqual(['0%', '0%', '0%', '0%', '0%']);

    fixture.componentRef.setInput('value', 0);
    fixture.detectChanges();
    expect(root.getAttribute('aria-label')).toBe('0 out of 5 stars');
    fixture.componentRef.setInput('value', -1);
    fixture.detectChanges();
    expect(root.getAttribute('aria-label')).toBe('0 out of 5 stars');

    fixture.componentRef.setInput('max', 3.9);
    fixture.componentRef.setInput('value', 8);
    fixture.detectChanges();
    expect(root.getAttribute('aria-label')).toBe('3 out of 3 stars');
    expect(fills()).toEqual(['100%', '100%', '100%']);

    fixture.componentRef.setInput('value', Infinity);
    fixture.detectChanges();
    expect(root.getAttribute('aria-label')).toBe('Not rated');

    fixture.componentRef.setInput('valueText', 'Noch keine Bewertungen');
    fixture.detectChanges();
    expect(root.getAttribute('aria-label')).toBe('Noch keine Bewertungen');
    expect(root.textContent?.trim()).toBe('Noch keine Bewertungen');
  });
});
