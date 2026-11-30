import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { JpButton } from '../button/button';
import { JpTeachingCallout } from './teaching-callout';

const meta: Meta<JpTeachingCallout> = {
  title: 'Primitives/Feedback/Teaching Callout',
  component: JpTeachingCallout,
  decorators: [moduleMetadata({ imports: [JpButton] })],
  parameters: { layout: 'padded' },
  args: {
    open: false,
    title: 'Create a schedule',
    targetId: 'teaching-callout-create-schedule',
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <button #starter type="button" (click)="open = true">Show schedule tip</button>
      <p [id]="targetId">Scheduled programs</p>
      <jp-teaching-callout
        [open]="open"
        [opener]="starter"
        [targetId]="targetId"
        [title]="title"
        (openChange)="open = $event"
      >
        <p>Assign an educator to the next program.</p>
        <jp-button size="sm" (click)="open = false">Got it</jp-button>
      </jp-teaching-callout>
    `,
  }),
};
export default meta;

type Story = StoryObj<JpTeachingCallout>;

export const Anchored: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const starter = canvas.getByRole('button', { name: 'Show schedule tip' });
    await userEvent.click(starter);
    const callout = await canvas.findByRole('dialog', {
      name: 'Create a schedule',
    });
    await expect(callout).not.toHaveAttribute('aria-modal');
    await expect(within(callout).getByRole('heading')).toHaveFocus();
    await userEvent.click(
      within(callout).getByRole('button', { name: 'Got it' }),
    );
    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull());
    await expect(starter).toHaveFocus();
  },
};
