import { Component, signal } from '@angular/core';
import {
  JpOnboardingTour,
  JpTeachingCallout,
  type JpOnboardingStep,
} from '@jp-design-system/ui';

@Component({
  selector: 'jp-ssr-onboarding',
  imports: [JpOnboardingTour, JpTeachingCallout],
  template: `
    <section aria-label="Roster onboarding">
      <button #tipOpener type="button" (click)="tipOpen.set(true)">
        Show the roster tip
      </button>
      <span id="roster-tip-target">Roster options</span>
      <jp-teaching-callout
        [open]="tipOpen()"
        targetId="roster-tip-target"
        title="Review roster options"
        [opener]="tipOpener"
        (openChange)="tipOpen.set($event)"
      >
        <p data-ssr-roster-tip>Check the available roster actions.</p>
      </jp-teaching-callout>

      <button #tourOpener type="button" (click)="activeStepId.set('lineup')">
        Start the lineup tour
      </button>
      <div
        role="region"
        aria-label="Lineup tour targets"
        tabindex="0"
        style="max-block-size: 5rem; overflow: auto"
      >
        <p id="lineup-tour-target">Starting lineup</p>
        <div aria-hidden="true" style="block-size: 12rem"></div>
        <p id="notes-tour-target">Game notes</p>
      </div>
      <jp-onboarding-tour
        [steps]="steps"
        [activeStepId]="activeStepId()"
        [opener]="tourOpener"
        (activeStepIdChange)="activeStepId.set($event)"
        (tourEnded)="result.set($event.reason)"
      />
      <p data-ssr-tour-result>{{ result() }}</p>
    </section>
  `,
})
export class Fixture {
  readonly tipOpen = signal(false);
  readonly activeStepId = signal<string | null>(null);
  readonly result = signal('');
  readonly steps: readonly JpOnboardingStep[] = [
    {
      id: 'lineup',
      targetId: 'lineup-tour-target',
      title: 'Review the starting lineup',
    },
    {
      id: 'notes',
      targetId: 'notes-tour-target',
      title: 'Read the game notes',
      description: 'Review the notes from the coach.',
    },
  ];
}
