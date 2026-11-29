import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { JP_MESSAGES } from '../../i18n';
import { JpButton } from '../button/button';
import { JpTeachingCallout } from '../teaching-callout/teaching-callout';

export interface JpOnboardingStep {
  id: string;
  targetId: string;
  title: string;
  description?: string;
}

export interface JpOnboardingOutcome {
  stepId: string;
  reason: 'finished' | 'skipped' | 'dismissed';
}

@Component({
  selector: 'jp-onboarding-tour',
  imports: [JpButton, JpTeachingCallout],
  templateUrl: './onboarding-tour.html',
  styleUrl: './onboarding-tour.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'jp-onboarding-tour' },
})
export class JpOnboardingTour {
  protected readonly messages = inject(JP_MESSAGES).onboarding;

  readonly steps = input.required<readonly JpOnboardingStep[]>();
  readonly activeStepId = input<string | null>(null);
  readonly opener = input<HTMLElement | null>(null);
  readonly activeStepIdChange = output<string | null>();
  readonly tourEnded = output<JpOnboardingOutcome>();

  private readonly validSteps = computed(() => {
    const steps = this.steps();
    const ids = new Set(steps.map((step) => step.id));
    return ids.has('') || ids.size !== steps.length ? [] : steps;
  });
  protected readonly index = computed(() =>
    this.validSteps().findIndex((step) => step.id === this.activeStepId()),
  );
  protected readonly step = computed<JpOnboardingStep | undefined>(
    () => this.validSteps()[this.index()],
  );
  protected readonly hasNext = computed(
    () => this.index() < this.validSteps().length - 1,
  );
  protected readonly progress = computed(() =>
    this.messages.progress({
      position: this.index() + 1,
      total: this.validSteps().length,
    }),
  );

  protected move(offset: -1 | 1): void {
    const adjacent = this.validSteps()[this.index() + offset];
    if (this.step() && adjacent) this.activeStepIdChange.emit(adjacent.id);
  }

  protected end(reason: JpOnboardingOutcome['reason']): void {
    const step = this.step();
    if (!step) return;
    this.activeStepIdChange.emit(null);
    this.tourEnded.emit({ stepId: step.id, reason });
  }
}
