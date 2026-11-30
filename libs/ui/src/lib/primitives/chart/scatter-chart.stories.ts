import type { Meta, StoryObj } from '@storybook/angular';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { JpScatterChart } from './scatter-chart';

const meta: Meta<JpScatterChart> = {
  title: 'Primitives/Data Display/Scatter Chart',
  component: JpScatterChart,
  parameters: { layout: 'padded' },
  args: {
    id: 'story-stream-table',
    label: 'River Lab · Stream table readings',
    description: 'Sample readings of sediment moved at different flow rates.',
    xAxisLabel: 'Flow rate (mL/s)',
    yAxisLabel: 'Sediment moved (g)',
    series: [
      {
        id: 'fine-sand',
        label: 'Fine sand',
        points: [
          { x: 83.3, y: 1.2 },
          { x: 89.5, y: 30.2 },
          { x: 91.5, y: 4.5 },
          { x: 91.5, y: 12 },
          { x: 95.8, y: 17.3 },
          { x: 98.1, y: 25 },
          { x: 103.2, y: 20.8 },
          { x: 106.5, y: 34 },
        ],
      },
      {
        id: 'coarse-sand',
        label: 'Coarse sand',
        points: [
          { x: 80.4, y: 1.1 },
          { x: 83, y: 3.5 },
          { x: 85.6, y: 15 },
          { x: 90.7, y: 28.6 },
          { x: 96.8, y: 0 },
          { x: 100, y: 28.1 },
          { x: 105.6, y: 18.3 },
        ],
      },
    ],
  },
};
export default meta;
type Story = StoryObj<JpScatterChart>;

export const StreamTable: Story = {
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
      name: 'River Lab · Stream table readings',
    });
    await expect(within(table).getAllByRole('row')).toHaveLength(16);
    await expect(
      within(table).getByRole('columnheader', { name: 'Flow rate (mL/s)' }),
    ).toBeVisible();
    await expect(
      within(table).getByRole('columnheader', {
        name: 'Sediment moved (g)',
      }),
    ).toBeVisible();
  },
};
export const LightCompact: Story = {
  ...StreamTable,
  globals: { theme: 'light', accent: 'cobalt', density: 'compact' },
};
export const Empty: Story = { args: { series: [] } };
