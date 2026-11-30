import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { expect, userEvent, within } from 'storybook/test';

import { JpBanner } from './banner';
import { JpButton } from '../button/button';

const meta: Meta<JpBanner> = {
  title: 'Primitives/Feedback/Banner',
  component: JpBanner,
  parameters: { layout: 'padded' },
  decorators: [moduleMetadata({ imports: [JpButton] })],
  args: {
    title: 'Riverbend Science Museum',
    message: 'Discovery Day starts at 10 a.m. Eastern time.',
    dismissible: true,
    tone: 'info',
    announce: false,
  },
  render: (args) => ({
    props: { ...args, visible: true },
    template: `@if (visible) { <jp-banner [title]="title" [message]="message" [tone]="tone" [dismissible]="dismissible" [announce]="announce" (dismissed)="visible=false" /> } @else { <jp-button variant="secondary" (click)="visible=true">Show banner</jp-button> }`,
  }),
};
export default meta;
type Story = StoryObj<JpBanner>;
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Dismiss banner' }),
    );
    await expect(
      canvas.queryByRole('region', { name: 'Riverbend Science Museum' }),
    ).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Show banner' }));
    await expect(
      canvas.getByRole('region', { name: 'Riverbend Science Museum' }),
    ).toBeVisible();
    (canvasElement.ownerDocument.activeElement as HTMLElement | null)?.blur();
  },
};
export const Error: Story = {
  args: {
    title: 'Score feed interrupted',
    tone: 'error',
    message: 'The museum schedule is temporarily unavailable. Try again.',
  },
};
