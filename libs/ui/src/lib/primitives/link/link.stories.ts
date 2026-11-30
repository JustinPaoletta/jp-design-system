import type { Meta, StoryObj } from '@storybook/angular';

import { JpLink } from './link';

const meta: Meta<JpLink> = {
  title: 'Primitives/Navigation/Link',
  component: JpLink,
  parameters: { layout: 'padded' },
  args: {},
  render: () => ({
    template:
      '<a jpLink href="https://science.nasa.gov/saturn/" target="_blank" rel="noopener noreferrer">Learn about Saturn at NASA</a>',
  }),
};
export default meta;
type Story = StoryObj<JpLink>;
export const Default: Story = {};
