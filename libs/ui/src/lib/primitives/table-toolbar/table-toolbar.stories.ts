import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { expect, userEvent, within } from 'storybook/test';
import { JpInput } from '../input/input';
import { JpButton } from '../button/button';
import { JpTable, type JpTableRowKey } from '../table/table';
import { JpTableToolbar, type JpTableFilter } from './table-toolbar';
const players = [
  { id: 'alex', name: 'Maya Chen', status: 'Scheduled' },
  { id: 'jordan', name: 'Samira Reed', status: 'Confirmed' },
  { id: 'maya', name: 'Nora Patel', status: 'Scheduled' },
];
const meta: Meta<JpTableToolbar> = {
  title: 'Primitives/Data Display/Table Toolbar',
  component: JpTableToolbar,
  decorators: [
    moduleMetadata({
      imports: [FormsModule, JpInput, JpButton, JpTableToolbar, JpTable],
    }),
  ],
  args: {
    activeFilters: [{ key: 'status', label: 'Availability: Scheduled' }],
    selectedCount: 2,
  },
  render: (args) => {
    const filters = signal<readonly JpTableFilter[]>(args.activeFilters ?? []);
    const selected = signal<readonly JpTableRowKey[]>(
      args.selectedCount ? ['alex', 'maya'] : [],
    );
    const schedule = signal(players);
    const query = signal('');
    const feedback = signal('');
    const added = computed(() =>
      schedule().some((player) => player.id === 'taylor'),
    );
    const visibleRows = computed(() =>
      schedule().filter(
        (player) =>
          (!filters().length || player.status === 'Scheduled') &&
          player.name.toLowerCase().includes(query().toLowerCase()),
      ),
    );
    return {
      props: {
        filters,
        selected,
        query,
        feedback,
        visibleRows,
        added,
        columns: [
          { key: 'name', header: 'Educator' },
          { key: 'status', header: 'Availability' },
        ],
        removeFilter: (key: string) =>
          filters.update((current) =>
            current.filter((filter) => filter.key !== key),
          ),
        addPlayer: () => {
          schedule.update((current) => [
            ...current,
            { id: 'taylor', name: 'Theo Price', status: 'Scheduled' },
          ]);
          feedback.set('Theo Price added to the schedule.');
        },
        archiveSelected: () => {
          const count = selected().length;
          schedule.update((current) =>
            current.filter((player) => !selected().includes(player.id)),
          );
          selected.set([]);
          feedback.set(`${count} educators archived.`);
        },
        reset: () => {
          filters.set(args.activeFilters ?? []);
          selected.set(args.selectedCount ? ['alex', 'maya'] : []);
          schedule.set(players);
          query.set('');
          feedback.set('');
        },
      },
      template: `<section style="max-inline-size:56rem">
        <jp-table-toolbar [activeFilters]="filters()" [selectedCount]="selected().length" (removeFilter)="removeFilter($event)" (clearFilters)="filters.set([])">
          <jp-input jpTableSearch label="Search educators" type="search" [ngModel]="query()" (ngModelChange)="query.set($event)" clearable />
          <jp-button jpTableActions [disabled]="added()" (click)="addPlayer()">Add educator</jp-button>
          <jp-button jpTableBulkActions variant="secondary" (click)="archiveSelected()">Archive selected</jp-button>
        </jp-table-toolbar>
        <jp-table caption="Riverbend schedule" [columns]="columns" [rows]="visibleRows()" selectable rowKey="id" [selectedKeys]="selected()" (selectedKeysChange)="selected.set($event)" />
        <p role="status">{{ feedback() }}</p>
        <jp-button variant="ghost" size="sm" (click)="reset()">Reset schedule</jp-button>
      </section>`,
    };
  },
};
export default meta;
type Story = StoryObj<JpTableToolbar>;
export const FilteredSelection: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Clear filters' }),
    );
    await expect(
      canvas.getByRole('cell', { name: 'Samira Reed' }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Archive selected' }),
    );
    await expect(canvas.queryByRole('cell', { name: 'Maya Chen' })).toBeNull();
    await expect(canvas.getByText('2 educators archived.')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Add educator' }));
    await expect(
      canvas.getByRole('cell', { name: 'Theo Price' }),
    ).toBeVisible();
    await userEvent.type(
      canvas.getByRole('searchbox', { name: 'Search educators' }),
      'Taylor',
    );
    await expect(
      canvas.queryByRole('cell', { name: 'Samira Reed' }),
    ).toBeNull();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Reset schedule' }),
    );
    await userEvent.click(
      canvas.getByRole('button', {
        name: /Remove filter: Availability: Scheduled/,
      }),
    );
    await expect(
      canvas.getByRole('cell', { name: 'Samira Reed' }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Reset schedule' }),
    );
    await expect(canvas.getByRole('cell', { name: 'Maya Chen' })).toBeVisible();
    (canvasElement.ownerDocument.activeElement as HTMLElement | null)?.blur();
  },
};
export const Unfiltered: Story = {
  args: { activeFilters: [], selectedCount: 0 },
};
