import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideJpMessages } from '../../i18n';
import {
  JpOnboardingOutcome,
  JpOnboardingStep,
  JpOnboardingTour,
} from './onboarding-tour';

const steps: readonly JpOnboardingStep[] = [
  {
    id: 'lineup',
    targetId: 'lineup-target',
    title: 'Review the lineup',
    description: 'Check the players.',
  },
  { id: 'notes', targetId: 'notes-target', title: 'Add notes' },
];

describe('JpOnboardingTour', () => {
  let fixture: ComponentFixture<JpOnboardingTour>;
  let content: HTMLElement;
  let changes: (string | null)[];
  let outcomes: JpOnboardingOutcome[];

  async function setActive(id: string | null): Promise<void> {
    fixture.componentRef.setInput('activeStepId', id);
    fixture.detectChanges();
    await fixture.whenStable();
  }

  function button(label: string): HTMLButtonElement | undefined {
    return [
      ...content.querySelectorAll<HTMLButtonElement>('dialog[open] button'),
    ].find(
      (item) =>
        (item.getAttribute('aria-label') ?? item.textContent?.trim()) === label,
    );
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideJpMessages({
          onboarding: {
            next: 'Continue',
            progress: ({ position, total }) => `${position}/${total} selected`,
          },
        }),
      ],
    });
    fixture = TestBed.createComponent(JpOnboardingTour);
    content = fixture.nativeElement as HTMLElement;
    changes = [];
    outcomes = [];
    fixture.componentRef.setInput('steps', steps);
    fixture.componentInstance.activeStepIdChange.subscribe((value) =>
      changes.push(value),
    );
    fixture.componentInstance.tourEnded.subscribe((value) =>
      outcomes.push(value),
    );
  });

  it('requests adjacent stable IDs and changes the view only when the app updates it', async () => {
    await setActive('lineup');
    expect(content.querySelector('dialog[open]')?.textContent).toContain(
      '1/2 selected',
    );
    expect(content.querySelector('dialog[open]')?.textContent).toContain(
      'Check the players.',
    );
    expect(button('Previous')).toBeUndefined();
    button('Continue')?.click();
    await fixture.whenStable();
    expect(changes).toEqual(['notes']);
    expect(content.querySelector('dialog[open] h2')?.textContent).toBe(
      'Review the lineup',
    );

    await setActive('notes');
    expect(content.querySelector('dialog[open]')?.textContent).toContain(
      '2/2 selected',
    );
    expect(content.querySelector('dialog[open] h2')?.textContent).toBe(
      'Add notes',
    );
    expect(button('Continue')).toBeUndefined();
    button('Previous')?.click();
    expect(changes).toEqual(['notes', 'lineup']);
    expect(outcomes).toEqual([]);
  });

  it.each([
    ['Finish', 'finished'],
    ['Skip tour', 'skipped'],
    ['Dismiss', 'dismissed'],
  ] as const)(
    'requests a distinct terminal outcome for %s',
    async (label, reason) => {
      fixture.componentRef.setInput('steps', [steps[0]]);
      await setActive('lineup');
      expect(button('Previous')).toBeUndefined();
      expect(button('Continue')).toBeUndefined();
      button(label)?.click();
      expect(changes).toEqual([null]);
      expect(outcomes).toEqual([{ stepId: 'lineup', reason }]);
      await setActive(null);
      expect(content.querySelector('[role="dialog"]')).toBeNull();
      expect(outcomes).toHaveLength(1);
    },
  );

  it.each([[], [steps[0], steps[0]], [{ ...steps[0], id: '' }, steps[0]]])(
    'stays closed for an empty or invalid step collection %#',
    async (...items) => {
      fixture.componentRef.setInput('steps', items);
      await setActive('lineup');
      expect(content.querySelector('[role="dialog"]')).toBeNull();
      expect(changes).toEqual([]);
      expect(outcomes).toEqual([]);
    },
  );

  it('closes silently when the application clears or removes its active ID', async () => {
    await setActive('lineup');
    expect(content.querySelector('dialog[open]')).not.toBeNull();
    fixture.componentRef.setInput('steps', [steps[1]]);
    await fixture.whenStable();
    expect(content.querySelector('[role="dialog"]')).toBeNull();
    await setActive('notes');
    expect(content.querySelector('dialog[open]')).not.toBeNull();
    await setActive(null);
    expect(changes).toEqual([]);
    expect(outcomes).toEqual([]);
  });
});
