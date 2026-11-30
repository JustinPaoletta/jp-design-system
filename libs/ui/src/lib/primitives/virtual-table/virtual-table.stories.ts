import { MUSEUM_COLLECTION } from '../science-museum.example';
import {
  componentWrapperDecorator,
  type Meta,
  type StoryObj,
} from '@storybook/angular';
import { expect, userEvent, within } from 'storybook/test';
import { JpVirtualTable } from './virtual-table';
const schedule = MUSEUM_COLLECTION.map((item) => [item.name, item.room]);
const rows = Array.from({ length: 10000 }, (_, i) => ({
  id: i,
  name: schedule[i % schedule.length][0] + ' · ' + (i + 1),
  region: schedule[i % schedule.length][1],
}));
const meta: Meta<JpVirtualTable> = {
  title: 'Primitives/Data Display/Virtual Table',
  component: JpVirtualTable,
  decorators: [
    componentWrapperDecorator(
      (story) =>
        `<section style="max-inline-size:56rem;margin:var(--jp-space-lg) auto"><h2 style="margin:0 0 var(--jp-space-md);font:var(--jp-font-weight-semibold) var(--jp-font-size-body)/var(--jp-font-line-height-normal) var(--jp-font-family-base);color:var(--jp-color-text-primary)">Museum collection</h2><p>The sample collection repeats across 10,000 rows to demonstrate scrolling.</p>${story}</section>`,
    ),
  ],
  parameters: { layout: 'padded' },
  args: {
    label: 'Museum collection',
    columns: [
      { key: 'name', header: 'Object' },
      { key: 'region', header: 'Gallery' },
    ],
    rows,
  },
};
export default meta;
type Story = StoryObj<JpVirtualTable>;
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText('1–7 of 10000 rows'),
    ).toBeVisible();
  },
};
export const Paginated: Story = {
  args: { virtual: false },
  play: async ({ canvasElement }) => {
    const frame = canvasElement.querySelector(
      '.jp-table__frame',
    ) as HTMLElement;
    await expect(frame.getBoundingClientRect().height).toBeLessThanOrEqual(360);
    await expect(frame.scrollHeight).toBeGreaterThan(frame.clientHeight);
    await expect(
      within(canvasElement).getByRole('button', { name: 'Next' }),
    ).toBeVisible();
  },
};
export const Empty: Story = { args: { rows: [] } };
export const Loading: Story = { args: { loading: true, rows: [] } };
export const Refreshing: Story = { args: { loading: true } };
export const Error: Story = {
  args: { error: 'The museum collection could not be loaded. Try again.' },
};
export const BrowsePages: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(
      canvasElement.querySelectorAll('tr[data-row-index]').length,
    ).toBeLessThan(30);
    await userEvent.click(c.getByRole('button', { name: 'Paginated rows' }));
    await expect(
      c.getByRole('table', { name: 'Museum collection' }),
    ).toBeVisible();
    await userEvent.click(c.getByRole('button', { name: 'Next' }));
    await expect(
      c.getByRole('cell', {
        name: schedule[50 % schedule.length][0] + ' · 51',
      }),
    ).toBeVisible();
  },
};

export const Narrow: Story = {
  args: { selectable: true, selectedKeys: [0] },
  decorators: [
    componentWrapperDecorator(
      (story) =>
        `<div style="inline-size:20rem;max-inline-size:100%">${story}</div>`,
    ),
  ],
  play: async ({ canvasElement }) => {
    const frame = canvasElement.querySelector('.frame') as HTMLElement;
    const row = frame.querySelector('tr[data-row-index]') as HTMLElement;
    const header = frame.querySelector('thead') as HTMLTableSectionElement;
    const selection = row.querySelector('td.selection') as HTMLTableCellElement;
    const checkbox = selection.querySelector(
      '.jp-checkbox__box',
    ) as HTMLElement;
    await expect(frame.scrollWidth).toBeLessThanOrEqual(
      Math.max(frame.clientWidth, 304) + 1,
    );
    await expect(row.getBoundingClientRect().height).toBe(48);
    await expect(header.getBoundingClientRect().height).toBe(40);
    await expect(checkbox.getBoundingClientRect().left).toBeGreaterThanOrEqual(
      selection.getBoundingClientRect().left,
    );
    await expect(checkbox.getBoundingClientRect().right).toBeLessThanOrEqual(
      selection.getBoundingClientRect().right,
    );
    await expect(within(row).getByRole('checkbox')).toBeChecked();
    frame.scrollTop = frame.scrollHeight;
    frame.dispatchEvent(new Event('scroll'));
    await expect(
      await within(canvasElement).findByRole('cell', {
        name: schedule[9999 % schedule.length][0] + ' · 10000',
      }),
    ).toBeVisible();
  },
};
