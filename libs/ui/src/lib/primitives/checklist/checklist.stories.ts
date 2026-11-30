import type { Meta, StoryObj } from '@storybook/angular';
import { expect, userEvent, within } from 'storybook/test';
import { JpChecklist } from './checklist';
const meta: Meta<JpChecklist> = {
  title: 'Primitives/Controls/Checklist',
  component: JpChecklist,
  parameters: { layout: 'padded' },
  args: {
    label: 'Opening checklist',
    items: [
      {
        id: 'quality',
        label: 'Museum collection',
        children: [
          { id: 'test', label: 'Read the program schedule' },
          { id: 'a11y', label: 'Add photo credits' },
          { id: 'blocked', label: 'Publish collection', disabled: true },
        ],
      },
      {
        id: 'publish',
        label: 'Save your visit notes',
        description: 'After you review the program schedule',
      },
    ],
  },
};
export default meta;
type Story = StoryObj<JpChecklist>;
export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
export const Empty: Story = { args: { items: [] } };
export const NestedCompletion: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(
      c.getByRole('checkbox', { name: 'Museum collection' }),
    );
    await expect(
      c.getByRole('checkbox', { name: 'Read the program schedule' }),
    ).toBeChecked();
    await expect(
      c.getByRole('checkbox', { name: 'Publish collection' }),
    ).not.toBeChecked();
    await expect(c.getByRole('status')).toHaveTextContent('2 of 4 completed');
    await userEvent.click(
      c.getByRole('checkbox', { name: 'Read the program schedule' }),
    );
    await expect(c.getByRole('status')).toHaveTextContent('1 of 4 completed');
  },
};
