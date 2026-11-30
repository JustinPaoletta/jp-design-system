import type { Meta, StoryObj } from '@storybook/angular';

import { JpMeter } from './meter';

const meta: Meta<JpMeter> = {
  title: 'Primitives/Data Display/Meter',
  component: JpMeter,
  parameters: { layout: 'padded' },
  args: {
    label: 'Exhibit checks complete',
    value: 5,
    max: 6,
    valueText: '5 of 6 opening checks complete',
  },
};
export default meta;
type Story = StoryObj<JpMeter>;
export const Default: Story = {};
