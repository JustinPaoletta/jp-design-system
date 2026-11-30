import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { expect, userEvent, within } from 'storybook/test';
import { JpTreeTable, type JpTreeTableRow } from './tree-table';

const rows: readonly JpTreeTableRow[] = [
  {
    key: 'website',
    label: 'Riverbend Science Museum',
    cells: { owner: 'Devon Brooks', hours: 26 },
    children: [
      {
        key: 'design',
        label: 'Gallery team',
        cells: { owner: 'Samira Reed', hours: 14 },
        children: [
          {
            key: 'landing',
            label: 'River Lab',
            cells: { owner: 'Samira Reed', hours: 6 },
          },
        ],
      },
      {
        key: 'engineering',
        label: 'Planetarium team',
        cells: { owner: 'Maya Chen', hours: 12 },
      },
    ],
  },
  {
    key: 'archive',
    label: '2025 archive',
    cells: { owner: '—', hours: '—' },
    disabled: true,
  },
];
const columns = [
  { key: 'owner', header: 'Program lead' },
  { key: 'hours', header: 'Educators', align: 'end' as const },
];
@Component({
  selector: 'jp-tree-table-story',
  imports: [JpTreeTable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <jp-tree-table
      id="story-projects"
      caption="Museum collection"
      nameHeader="Group"
      [rows]="rows"
      [columns]="columns"
      selectable
      [expandedKeys]="expanded()"
      (expandedKeysChange)="expanded.set($event)"
      [selectedKeys]="selected()"
      (selectedKeysChange)="selected.set($event)"
    />
    <p role="status">Selected groups: {{ selected().length }}</p>
  `,
})
class TreeTableStory {
  readonly rows = rows;
  readonly columns = columns;
  readonly expanded = signal<string[]>([]);
  readonly selected = signal<string[]>([]);
}
const meta: Meta<JpTreeTable> = {
  title: 'Primitives/Data Display/Tree Table',
  component: JpTreeTable,
  decorators: [moduleMetadata({ imports: [TreeTableStory] })],
  parameters: { layout: 'padded' },
  args: {
    id: 'tree-table-states',
    caption: 'Museum collection',
    nameHeader: 'Group',
    rows,
    columns,
  },
};
export default meta;
type Story = StoryObj<JpTreeTable>;
export const ProjectBreakdown: Story = {
  render: () => ({ template: '<jp-tree-table-story />' }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Expand Riverbend Science Museum' }),
    );
    await userEvent.click(
      canvas.getByRole('button', { name: 'Expand Gallery team' }),
    );
    await expect(
      canvas.getByRole('rowheader', {
        name: 'Riverbend Science Museum / Gallery team / River Lab',
      }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole('checkbox', { name: 'Select River Lab' }),
    );
    await userEvent.click(
      canvas.getByRole('button', { name: 'Collapse Riverbend Science Museum' }),
    );
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Selected groups: 1',
    );
    await userEvent.click(
      canvas.getByRole('button', { name: 'Expand Riverbend Science Museum' }),
    );
    await expect(
      canvas.getByRole('checkbox', { name: 'Select River Lab' }),
    ).toBeChecked();
  },
};
export const Empty: Story = { args: { rows: [] } };
export const Loading: Story = { args: { rows: [], state: 'loading' } };
export const Error: Story = { args: { rows: [], state: 'error' } };
export const Disabled: Story = {
  args: {
    disabled: true,
    selectable: true,
    expandedKeys: ['website', 'design'],
  },
};
export const RightToLeft: Story = {
  render: () => ({ template: '<div dir="rtl"><jp-tree-table-story /></div>' }),
};
