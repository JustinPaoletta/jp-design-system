import {
  componentWrapperDecorator,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular';
import { expect, userEvent, within } from 'storybook/test';
import { JpButton } from '../button/button';
import { JpPageHeader } from './page-header';

const meta: Meta<JpPageHeader> = {
  title: 'Primitives/Layout/Page Header',
  component: JpPageHeader,
  decorators: [
    componentWrapperDecorator(
      (story) =>
        `<div style="max-inline-size:60rem;margin:var(--jp-space-lg) auto">${story}</div>`,
    ),
    moduleMetadata({ imports: [JpButton] }),
  ],
  parameters: { layout: 'padded' },
  args: {
    title: 'program schedule',
    headingLevel: 'h1',
    description: 'Plan your visit to Riverbend Science Museum.',
  },
  render: (args) => ({
    props: { ...args, saved: false },
    template: `<jp-page-header [title]="title" [description]="description" [headingLevel]="headingLevel">
      <span jpPageMeta role="status">{{ saved ? 'Schedule saved in this preview.' : 'Discovery Day' }}</span>
      <jp-button jpPageActions [disabled]="saved" (click)="saved = true">{{ saved ? 'Schedule saved' : 'Save schedule' }}</jp-button>
    </jp-page-header>`,
  }),
};
export default meta;
type Story = StoryObj<JpPageHeader>;
export const Default: Story = {};
export const Saved: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Save schedule' }),
    );
    await expect(
      canvas.getByRole('button', { name: 'Schedule saved' }),
    ).toBeDisabled();
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Schedule saved in this preview.',
    );
  },
};
export const LongContent: Story = {
  args: {
    title: 'The Discovery Day educators',
    description:
      'Find program times and room details for Discovery Day on October 19, 2026.',
  },
};
