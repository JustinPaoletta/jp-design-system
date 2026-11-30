import type { Meta, StoryObj } from '@storybook/angular';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { JpOnboardingTour } from './onboarding-tour';

const meta: Meta<JpOnboardingTour> = {
  title: 'Primitives/Feedback/Onboarding Tour',
  component: JpOnboardingTour,
  parameters: { layout: 'padded' },
  args: {
    steps: [
      {
        id: 'schedule',
        targetId: 'onboarding-tour-schedule',
        title: 'Review the schedule',
        description: 'Check which educators are assigned.',
      },
      {
        id: 'notes',
        targetId: 'onboarding-tour-missing-notes',
        title: 'Read the visit notes',
        description: 'Review the visitor guide before your visit.',
      },
    ],
  },
  render: (args) => ({
    props: { ...args, activeStepId: null, outcome: '' },
    template: `
      <button #starter type="button" (click)="activeStepId = 'schedule'">Start schedule tour</button>
      <p id="onboarding-tour-schedule">Scheduled programs</p>
      <jp-onboarding-tour
        [steps]="steps"
        [opener]="starter"
        [(activeStepId)]="activeStepId"
        (tourEnded)="outcome = $event.reason"
      />
      <p role="status">{{ outcome }}</p>
    `,
  }),
};
export default meta;

type Story = StoryObj<JpOnboardingTour>;

export const AnchoredAndModalSteps: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const starter = canvas.getByRole('button', { name: 'Start schedule tour' });
    await userEvent.click(starter);
    const first = await canvas.findByRole('dialog', {
      name: 'Review the schedule',
    });
    await expect(first).not.toHaveAttribute('aria-modal');
    await expect(within(first).getByText('Step 1 of 2')).toBeVisible();

    await userEvent.click(within(first).getByRole('button', { name: 'Next' }));
    const fallback = await canvas.findByRole('dialog', {
      name: 'Read the visit notes',
    });
    await expect(fallback).toHaveAttribute('aria-modal', 'true');
    await expect(within(fallback).getByText('Step 2 of 2')).toBeVisible();
    await userEvent.click(
      within(fallback).getByRole('button', { name: 'Previous' }),
    );
    const revisited = await canvas.findByRole('dialog', {
      name: 'Review the schedule',
    });
    await expect(within(revisited).getByRole('heading')).toHaveFocus();

    await userEvent.click(
      within(revisited).getByRole('button', { name: 'Next' }),
    );
    const last = await canvas.findByRole('dialog', {
      name: 'Read the visit notes',
    });
    await userEvent.click(within(last).getByRole('button', { name: 'Finish' }));
    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull());
    await expect(canvas.getByRole('status')).toHaveTextContent('finished');
    await expect(starter).toHaveFocus();
  },
};
