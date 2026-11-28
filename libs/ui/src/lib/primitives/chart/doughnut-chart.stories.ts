import type { Meta, StoryObj } from '@storybook/angular';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { JpDoughnutChart } from './doughnut-chart';

const meta: Meta<JpDoughnutChart> = {
  title: 'Primitives/Data Display/Doughnut Chart',
  component: JpDoughnutChart,
  parameters: { layout: 'padded' },
  args: {
    id: 'story-pitch-mix',
    label: 'Bullpen pitch mix',
    description: 'Sample pitch counts from a bullpen session.',
    segmentLabel: 'Pitch type',
    valueLabel: 'Pitches (count)',
    segments: [
      { id: 'four-seam', label: 'Four-seam fastball', value: 16 },
      { id: 'sinker', label: 'Sinker', value: 12 },
      { id: 'slider', label: 'Slider', value: 13 },
      { id: 'sweeper', label: 'Sweeper', value: 8 },
      { id: 'cutter', label: 'Cutter', value: 9 },
      { id: 'curveball', label: 'Curveball', value: 11 },
      { id: 'changeup', label: 'Changeup', value: 7 },
      { id: 'splitter', label: 'Splitter', value: 5 },
    ],
  },
};
export default meta;
type Story = StoryObj<JpDoughnutChart>;

export const PitchMix: Story = {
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
    const table = chart.getByRole('table', { name: 'Bullpen pitch mix' });
    await expect(within(table).getAllByRole('row')).toHaveLength(9);
    await expect(
      within(table).getByRole('rowheader', { name: 'Splitter' }),
    ).toBeVisible();
  },
};
export const LightCompact: Story = {
  ...PitchMix,
  globals: { theme: 'light', accent: 'cobalt', density: 'compact' },
};
export const AllZero: Story = {
  args: { segments: [{ id: 'slider', label: 'Slider', value: 0 }] },
};
