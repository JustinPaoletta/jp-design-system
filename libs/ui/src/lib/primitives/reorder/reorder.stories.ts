import type { Meta, StoryObj } from '@storybook/angular';
import { expect, userEvent, within } from 'storybook/test';
import { JpReorder } from './reorder';
const meta: Meta<JpReorder> = {
  title: 'Primitives/Selection/Reorder',
  component: JpReorder,
  parameters: { layout: 'padded' },
  args: {
    id: 'story-priorities',
    label: 'Collection priorities',
    items: [
      {
        id: 'audit',
        label: 'Choose your museum events',
        description:
          'Put the planetarium show, stream table, and prism workshop in visit order.',
      },
      { id: 'docs', label: 'Read the Discovery Day schedule' },
      { id: 'release', label: 'Write your Discovery Day memory' },
    ],
  },
};
export default meta;
type Story = StoryObj<JpReorder>;
export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
export const Empty: Story = { args: { items: [] } };
export const KeyboardAndCancel: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const handle = c.getByRole('button', {
      name: 'Reorder: Choose your museum events',
    });
    await userEvent.click(handle);
    await userEvent.keyboard('{End}');
    await expect(c.getByRole('status')).toHaveTextContent('3 of 3');
    await userEvent.keyboard('{Escape}');
    await expect(c.getAllByRole('listitem')[0]).toHaveTextContent(
      'Choose your museum events',
    );
    await userEvent.click(
      c.getByRole('button', {
        name: 'Move down: Choose your museum events',
      }),
    );
    await expect(c.getAllByRole('listitem')[1]).toHaveTextContent(
      'Choose your museum events',
    );
    await userEvent.click(handle);
    await userEvent.keyboard('{Home}{Enter}');
    await expect(c.getAllByRole('listitem')[0]).toHaveTextContent(
      'Choose your museum events',
    );
    await expect(handle).toHaveFocus();
  },
};
