import { MUSEUM_HOURS, MUSEUM_VISIT_SERIES } from '../science-museum.example';
import type { Meta, StoryObj } from '@storybook/angular';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { JpChart } from './chart';
const meta: Meta<JpChart> = {
  title: 'Primitives/Data Display/Chart',
  component: JpChart,
  parameters: { layout: 'padded' },
  args: {
    id: 'story-chart',
    label: 'Check-ins throughout the day',
    description:
      'Cumulative check-ins for the galleries and labs on Discovery Day.',
    labels: MUSEUM_HOURS,
    series: MUSEUM_VISIT_SERIES,
  },
};
export default meta;
type Story = StoryObj<JpChart>;
export const Default: Story = {};
export const Line: Story = { args: { type: 'line' } };
export const Stacked: Story = {
  args: {
    label: 'Check-ins by hour',
    description:
      'Check-ins by hour for galleries and labs. The last lab entry is unavailable.',
    stacked: true,
    formatOptions: { maximumFractionDigits: 0 },
    series: MUSEUM_VISIT_SERIES.map(({ id, label, values }) => ({
      id,
      label,
      values: values.map((value, index) =>
        id === 'labs' && index === 8 ? null : value - (values[index - 1] ?? 0),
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
    const table = chart.getByRole('table', { name: 'Check-ins by hour' });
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
  args: { error: 'Check-ins could not be loaded. Try again.' },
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
    await userEvent.click(c.getByRole('button', { name: 'Galleries' }));
    await expect(c.getByRole('button', { name: 'Galleries' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await userEvent.click(
      c.getByRole('combobox', { name: 'Inspect category' }),
    );
    await userEvent.click(await c.findByRole('option', { name: '5 p.m.' }));
    await expect(c.getByText('Labs · 5 p.m.')).toBeVisible();
    await userEvent.click(
      c.getByText('View chart data', { selector: 'summary' }),
    );
    await expect(
      c.getByRole('table', { name: 'Check-ins throughout the day' }),
    ).toBeVisible();
    await expect(c.getAllByRole('cell', { name: '470' })[0]).toBeVisible();
  },
};
