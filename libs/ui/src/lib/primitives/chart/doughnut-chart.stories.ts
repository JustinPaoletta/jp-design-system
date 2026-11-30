import type { Meta, StoryObj } from '@storybook/angular';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { JpDoughnutChart } from './doughnut-chart';

const meta: Meta<JpDoughnutChart> = {
  title: 'Primitives/Data Display/Doughnut Chart',
  component: JpDoughnutChart,
  parameters: { layout: 'padded' },
  args: {
    id: 'story-workshop-bookings',
    label: 'Workshop bookings by activity',
    description: 'Bookings for Discovery Day drop-in activities.',
    segmentLabel: 'Activity',
    valueLabel: 'Bookings',
    segments: [
      { id: 'build-river', label: 'Build a river bend', value: 16 },
      { id: 'sand', label: 'Follow a grain of sand', value: 12 },
      { id: 'light', label: 'Split a beam of light', value: 13 },
      { id: 'shadow', label: 'Make a colored shadow', value: 8 },
      { id: 'magnet', label: 'Guide a magnet', value: 9 },
      { id: 'spectrum', label: 'Build a spectrum', value: 11 },
      { id: 'lens', label: 'Focus a lens', value: 7 },
      { id: 'map', label: 'Read a lunar map', value: 5 },
    ],
  },
};
export default meta;
type Story = StoryObj<JpDoughnutChart>;

export const WorkshopBookings: Story = {
  play: async ({ canvasElement }) => {
    const chart = within(canvasElement);
    await waitFor(() =>
      expect(canvasElement.querySelector('.plot')).toHaveAttribute(
        'data-rendered',
        'true',
      ),
    );
    await userEvent.click(
      chart.getByText('View chart data', { selector: 'summary' }),
    );
    await expect(canvasElement.querySelector('details')).toHaveAttribute(
      'open',
      '',
    );
    const table = chart.getByRole('table', {
      name: 'Workshop bookings by activity',
    });
    await expect(within(table).getAllByRole('row')).toHaveLength(9);
    await expect(
      within(table).getByRole('rowheader', { name: 'Read a lunar map' }),
    ).toBeVisible();
  },
};
export const LightCompact: Story = {
  ...WorkshopBookings,
  globals: { theme: 'light', accent: 'cobalt', density: 'compact' },
};
export const AllZero: Story = {
  args: {
    segments: [{ id: 'light', label: 'Split a beam of light', value: 0 }],
  },
};
