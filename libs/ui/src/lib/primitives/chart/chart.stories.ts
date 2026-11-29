import { GAME_SIX_INNINGS, GAME_SIX_SCORE_SERIES } from '../game-six.example';
import type { Meta, StoryObj } from '@storybook/angular';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { JpChart } from './chart';
const meta: Meta<JpChart> = {
  title: 'Primitives/Data Display/Chart',
  component: JpChart,
  parameters: { layout: 'padded' },
  args: {
    id: 'story-chart',
    label: 'Game 6 · Cumulative runs',
    description: 'Score after each inning. Tampa Bay did not bat in the ninth.',
    labels: GAME_SIX_INNINGS,
    series: GAME_SIX_SCORE_SERIES,
  },
};
export default meta;
type Story = StoryObj<JpChart>;
export const Default: Story = {};
export const Line: Story = { args: { type: 'line' } };
export const Stacked: Story = {
  args: {
    label: 'Game 6 · Runs by inning',
    description: 'Runs scored by each club in each inning.',
    stacked: true,
    formatOptions: { maximumFractionDigits: 0 },
    series: GAME_SIX_SCORE_SERIES.map(({ id, label, values }) => ({
      id,
      label,
      values: values.map((value, index) =>
        id === 'rays' && index === 8 ? null : value - (values[index - 1] ?? 0),
      ),
    })),
  },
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
    const table = chart.getByRole('table', { name: 'Game 6 · Runs by inning' });
    await expect(within(table).getByText('No value')).toBeVisible();
  },
};
export const LightTheme: Story = {
  args: { type: 'line' },
  globals: { theme: 'light', accent: 'cobalt', density: 'compact' },
  parameters: {
    // Theme attributes belong to the document root. Give this Docs example its
    // own document so it can use a different theme from the other examples.
    docs: { story: { inline: false, height: '29rem' } },
  },
  play: async ({ canvasElement }) => {
    const root = canvasElement.ownerDocument.documentElement;
    await expect(root).toHaveAttribute('data-jp-theme', 'light');
    await expect(getComputedStyle(root).colorScheme).toBe('light');
    await waitFor(() =>
      expect(canvasElement.querySelector('.plot')).toHaveAttribute(
        'data-rendered',
        'true',
      ),
    );
  },
};
export const Empty: Story = { args: { labels: [], series: [] } };
export const Loading: Story = {
  args: { loading: true, labels: [], series: [] },
};
export const Refreshing: Story = { args: { loading: true } };
export const Error: Story = {
  args: { error: 'Player statistics are temporarily unavailable. Try again.' },
};
export const AccessibleData: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() =>
      expect(canvasElement.querySelector('.plot')).toHaveAttribute(
        'data-rendered',
        'true',
      ),
    );
    await userEvent.click(c.getByRole('button', { name: 'Rays' }));
    await expect(c.getByRole('button', { name: 'Rays' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await userEvent.click(
      c.getByRole('combobox', { name: 'Inspect category' }),
    );
    await userEvent.click(await c.findByRole('option', { name: '8th' }));
    await expect(c.getByText('Guardians · 8th')).toBeVisible();
    await userEvent.click(
      c.getByText('View chart data', { selector: 'summary' }),
    );
    await expect(
      c.getByRole('table', { name: 'Game 6 · Cumulative runs' }),
    ).toBeVisible();
    await expect(c.getAllByRole('cell', { name: '7' })[0]).toBeVisible();
  },
};
