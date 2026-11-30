import { MUSEUM_PROGRAMS, MUSEUM_ROOM_CHECKS } from '../science-museum.example';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { JpInput } from '../input/input';
import { JpPagination } from '../pagination/pagination';
import { JpTableToolbar } from '../table-toolbar/table-toolbar';
import { type JpTableRowKey, type JpTableSort } from './table';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { expect, userEvent, within } from 'storybook/test';
import { JpBadge } from '../badge/badge';
import { JpButton } from '../button/button';
import { JpEmptyState } from '../empty-state/empty-state';
import { JpTable, JpTableCellDef, JpTableRowDetail } from './table';

type TableArgs = {
  caption: string;
  striped: boolean;
  empty: boolean;
};

const columns = [
  { key: 'name', header: 'Educator' },
  { key: 'status', header: 'Status' },
  { key: 'region', header: 'Role', align: 'end' as const },
];

const rows = [
  { name: 'Maya Chen', status: 'Scheduled', region: 'Planetarium educator' },
  { name: 'Samira Reed', status: 'Confirmed', region: 'River Lab educator' },
  { name: 'Nora Patel', status: 'Scheduled', region: 'Program coordinator' },
];

const meta: Meta<TableArgs> = {
  title: 'Primitives/Data Display/Table',
  component: JpTable,
  decorators: [
    moduleMetadata({
      imports: [JpTable, JpTableCellDef, JpBadge, JpEmptyState, JpButton],
    }),
  ],
  parameters: {
    layout: 'padded',
  },
  args: {
    caption: 'Riverbend schedule',
    striped: true,
    empty: false,
  },
  render: (args) => ({
    props: {
      ...args,
      columns,
      rows: args.empty ? [] : rows,
      statusTone(value: string) {
        if (value === 'Scheduled') {
          return 'success';
        }
        if (value === 'Confirmed') {
          return 'warning';
        }
        return 'neutral';
      },
    },
    template: `
      <jp-table
        [caption]="caption"
        [columns]="columns"
        [rows]="rows"
        [striped]="striped"
      >
        <ng-template jpTableCell="status" let-value>
          <jp-badge [tone]="statusTone(value)">{{ value }}</jp-badge>
        </ng-template>
        <jp-empty-state
          title="No matching programs"
          description="Clear the filters to return to the program schedule."
        >
          <jp-button variant="secondary">Clear filters</jp-button>
        </jp-empty-state>
      </jp-table>
    `,
  }),
};

export default meta;
type Story = StoryObj<TableArgs>;

export const Populated: Story = {
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('caption')?.textContent).toContain(
      'Riverbend schedule',
    );
    await expect(canvasElement.querySelectorAll('tbody tr').length).toBe(3);
    await expect(canvasElement.querySelector('jp-badge')).toBeTruthy();
  },
};

export const Plain: Story = {
  args: { striped: false },
  play: async ({ canvasElement }) => {
    await expect(
      (
        canvasElement.querySelector('jp-table') as HTMLElement
      ).classList.contains('jp-table--striped'),
    ).toBe(false);
  },
};

export const Empty: Story = {
  args: { empty: true },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('tbody')).toBeNull();
    await expect(
      canvasElement.querySelector('.jp-empty-state__title')?.textContent,
    ).toContain('No matching programs');
  },
};

const wideColumns = [
  { key: 'name', header: 'Educator' },
  { key: 'env', header: 'Team' },
  { key: 'status', header: 'Status' },
  { key: 'region', header: 'Role' },
  { key: 'owner', header: 'Manager' },
  { key: 'lastDeploy', header: 'Last shift' },
  { key: 'requests', header: 'At bats', align: 'end' as const },
  { key: 'latency', header: 'Hits', align: 'end' as const },
];

const wideRows = [
  {
    name: 'Maya Chen',
    env: 'Active schedule',
    status: 'Scheduled',
    region: 'Planetarium educator',
    owner: 'Devon Brooks',
    lastDeploy: 'Oct 19, 2026',
    requests: 0,
    latency: 0,
  },
  {
    name: 'Samira Reed',
    env: 'Active schedule',
    status: 'Confirmed',
    region: 'River Lab educator',
    owner: 'Devon Brooks',
    lastDeploy: 'Oct 19, 2026',
    requests: 4,
    latency: 1,
  },
  {
    name: 'Nora Patel',
    env: 'Active schedule',
    status: 'Scheduled',
    region: 'Program coordinator',
    owner: 'Devon Brooks',
    lastDeploy: 'Oct 19, 2026',
    requests: 1,
    latency: 0,
  },
];

export const Scrollable: Story = {
  render: () => ({
    props: {
      columns: wideColumns,
      rows: wideRows,
      statusTone(value: string) {
        if (value === 'Scheduled') {
          return 'success';
        }
        if (value === 'Confirmed') {
          return 'warning';
        }
        return 'neutral';
      },
    },
    template: `
      <div style="max-width: 32rem;">
        <jp-table
          caption="Educator statistics (scroll horizontally)"
          [columns]="columns"
          [rows]="rows"
          [striped]="true"
        >
          <ng-template jpTableCell="status" let-value>
            <jp-badge [tone]="statusTone(value)">{{ value }}</jp-badge>
          </ng-template>
        </jp-table>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const frame = canvasElement.querySelector(
      '.jp-table__frame',
    ) as HTMLElement | null;
    await expect(frame).toBeTruthy();
    await expect(canvasElement.querySelectorAll('th').length).toBe(8);
  },
};

@Component({
  selector: 'jp-table-toolkit-example',
  imports: [
    FormsModule,
    JpTable,
    JpTableToolbar,
    JpPagination,
    JpInput,
    JpButton,
  ],
  template: `
    <jp-table-toolbar
      [activeFilters]="
        search() ? [{ key: 'search', label: 'Search: ' + search() }] : []
      "
      [selectedCount]="selected().length"
      (clearFilters)="setSearch('')"
      (removeFilter)="setSearch('')"
    >
      <jp-input
        jpTableSearch
        label="Search educators"
        type="search"
        [ngModel]="search()"
        (ngModelChange)="setSearch($event)"
      />
      <jp-button
        jpTableBulkActions
        variant="secondary"
        (click)="selected.set([])"
        >Clear selection</jp-button
      >
    </jp-table-toolbar>
    <jp-table
      caption="Museum collection"
      [columns]="columns"
      [rows]="visible()"
      rowKey="name"
      selectable
      [sort]="sort()"
      (sortChange)="setSort($event)"
      [selectedKeys]="selected()"
      (selectionChange)="selected.set($event)"
      emptyTitle="No matching educators"
      emptyDescription="Clear the search to show all educators."
    />
    <jp-pagination
      [page]="page()"
      [pageSize]="2"
      [total]="filtered().length"
      (pageChange)="page.set($event)"
    />
  `,
})
class TableToolkitExample {
  readonly columns = [
    { key: 'name', header: 'Educator', sortable: true },
    { key: 'status', header: 'Status' },
    { key: 'region', header: 'Role' },
  ];
  readonly search = signal('');
  readonly sort = signal<JpTableSort | null>(null);
  readonly selected = signal<JpTableRowKey[]>([]);
  readonly page = signal(1);
  readonly filtered = computed(() => {
    const filtered = rows.filter((row) =>
      row.name.toLowerCase().includes(this.search().toLowerCase()),
    );
    const sort = this.sort();
    return sort
      ? filtered.sort(
          (a, b) =>
            a.name.localeCompare(b.name) * (sort.direction === 'asc' ? 1 : -1),
        )
      : filtered;
  });
  readonly visible = computed(() =>
    this.filtered().slice((this.page() - 1) * 2, this.page() * 2),
  );
  setSearch(value: string): void {
    this.search.set(value);
    this.page.set(1);
  }
  setSort(value: JpTableSort | null): void {
    this.sort.set(value);
    this.page.set(1);
  }
}

export const ControlledToolkit: Story = {
  decorators: [moduleMetadata({ imports: [TableToolkitExample] })],
  render: () => ({ template: '<jp-table-toolkit-example />' }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /^Educator$/ }));
    await expect(canvasElement.querySelector('th[aria-sort]')).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    await userEvent.click(
      canvas.getByRole('checkbox', { name: 'Select Maya Chen' }),
    );
    await expect(canvas.getByRole('status')).toHaveTextContent('1 selected');
    await userEvent.click(canvas.getByRole('button', { name: /^Next$/ }));
    await expect(canvasElement.querySelector('tbody')).toHaveTextContent(
      'Samira Reed',
    );
    await userEvent.type(
      canvas.getByRole('searchbox', { name: 'Search educators' }),
      'missing',
    );
    await expect(canvasElement.querySelector('tbody')).toBeNull();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Clear filters' }),
    );
    await expect(canvasElement.querySelectorAll('tbody tr')).toHaveLength(2);
  },
};

@Component({
  selector: 'jp-table-advanced-example',
  imports: [JpTable, JpTableRowDetail, JpButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<jp-table
    id="advanced-table-story"
    caption="Riverbend schedule details"
    [columns]="columns"
    [rows]="rows"
    columnChooser
    resizable
    stickyHeader
    stickyFirstColumn
    maxHeight="20rem"
    [visibleColumnKeys]="visible()"
    (visibleColumnKeysChange)="visible.set($event)"
    [columnWidths]="widths()"
    (columnWidthsChange)="widths.set($event)"
    [expandedKeys]="expanded()"
    (expandedKeysChange)="expanded.set($event)"
  >
    <ng-template jpTableRowDetail let-row
      ><p>Manager: {{ row.owner }}</p>
      <jp-button type="button" variant="secondary"
        >Review {{ row.name }}</jp-button
      ></ng-template
    >
  </jp-table>`,
})
class AdvancedTableExample {
  readonly columns = [
    { key: 'name', header: 'Educator', width: 240 },
    { key: 'owner', header: 'Manager', width: 220 },
    { key: 'region', header: 'Role', width: 220 },
  ];
  readonly rows = [
    {
      id: 'api',
      name: 'Maya Chen',
      owner: 'Devon Brooks',
      region: 'Planetarium educator',
    },
    {
      id: 'jobs',
      name: 'Samira Reed',
      owner: 'Devon Brooks',
      region: 'River Lab educator',
    },
  ];
  readonly visible = signal(['name', 'owner', 'region']);
  readonly widths = signal<Record<string, number>>({});
  readonly expanded = signal<JpTableRowKey[]>([]);
}
export const AdvancedControls: Story = {
  decorators: [moduleMetadata({ imports: [AdvancedTableExample] })],
  render: () => ({ template: '<jp-table-advanced-example />' }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByText('Columns', { selector: 'summary' }));
    await userEvent.click(c.getByRole('checkbox', { name: 'Manager' }));
    await expect(c.queryByRole('columnheader', { name: 'Manager' })).toBeNull();
    const width = c.getByRole('spinbutton', {
      name: 'Width in pixels: Educator',
    });
    await userEvent.clear(width);
    await userEvent.type(width, '320');
    await userEvent.tab();
    await expect(width).toHaveValue(320);
    const expand = c.getByRole('button', {
      name: 'Show details: Maya Chen',
    });
    await userEvent.click(expand);
    await expect(expand).toHaveAttribute('aria-expanded', 'true');
    await expect(
      c.getByRole('button', { name: 'Review Maya Chen' }),
    ).toBeVisible();
    await userEvent.click(expand);
    await expect(
      c.queryByRole('button', { name: 'Review Maya Chen' }),
    ).toBeNull();
  },
};

export const ProgramAttendance: Story = {
  render: () => ({
    props: {
      rows: MUSEUM_PROGRAMS,
      columns: [
        { key: 'name', header: 'Program' },
        { key: 'room', header: 'Room' },
        { key: 'time', header: 'Starts' },
        { key: 'booked', header: 'Seats booked', align: 'end' },
        { key: 'capacity', header: 'Capacity', align: 'end' },
      ],
    },
    template: `<div style="max-inline-size:64rem;margin-inline:auto"><jp-table caption="Discovery Day bookings" [columns]="columns" [rows]="rows"><ng-template jpTableCell="time" let-value><span style="white-space:nowrap">{{ value }}</span></ng-template></jp-table><p>All times are in Eastern time.</p></div>`,
  }),
};

export const RoomChecks: Story = {
  render: () => ({
    props: {
      rows: MUSEUM_ROOM_CHECKS,
      columns: [
        { key: 'name', header: 'Check' },
        { key: 'room', header: 'Room' },
        { key: 'lead', header: 'Assigned to' },
        { key: 'status', header: 'Status' },
      ],
    },
    template: `<div style="max-inline-size:64rem;margin-inline:auto"><jp-table caption="Exhibit opening checks" [columns]="columns" [rows]="rows" /></div>`,
  }),
};
