import { MUSEUM_ARTWORK } from '../science-museum.example';
import {
  componentWrapperDecorator,
  type Meta,
  type StoryObj,
} from '@storybook/angular';
import { expect, userEvent, within } from 'storybook/test';

import { JpAvatarGroup } from './avatar-group';

const illustrationCaption = componentWrapperDecorator(
  (story) =>
    `<div style="max-width:40rem">${story}<p style="font-size:var(--jp-font-size-caption);color:var(--jp-color-text-muted)">AI-generated staff illustrations.</p></div>`,
);

const meta: Meta<JpAvatarGroup> = {
  title: 'Primitives/Identity/Avatar Group',
  component: JpAvatarGroup,
  parameters: { layout: 'padded' },
  args: {
    label: 'Educators',
    people: [
      { id: 'a', name: 'Maya Chen' },
      { id: 'g', name: 'Samira Reed' },
      { id: 'l', name: 'Nora Patel' },
    ],
    max: 2,
  },
};
export default meta;
type Story = StoryObj<JpAvatarGroup>;
export const Default: Story = {};

export const IllustratedMembers: Story = {
  decorators: [illustrationCaption],
  args: {
    people: [
      {
        id: 'a',
        name: 'Maya Chen',
        src: MUSEUM_ARTWORK.maya.src,
      },
      {
        id: 'g',
        name: 'Samira Reed',
        src: MUSEUM_ARTWORK.samira.src,
      },
      { id: 'l', name: 'Nora Patel' },
      {
        id: 's',
        name: 'Eli Torres',
        src: MUSEUM_ARTWORK.eli.src,
      },
      { id: 'r', name: 'Sofia Alvarez' },
    ],
    max: 2,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Show 3 more items' });
    await userEvent.click(trigger);
    await expect(
      canvas.getByRole('region', { name: 'Educators' }),
    ).toHaveFocus();
    await expect(canvas.getByText('Nora Patel')).toBeVisible();
    await expect(canvas.getByText('Eli Torres')).toBeVisible();
    await expect(canvas.getByText('Sofia Alvarez')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  },
};
