import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { Meta, StoryObj } from '@storybook/angular';
import { expect, userEvent, within } from 'storybook/test';
import {
  JpButton,
  JpHeading,
  JpInline,
  JpInlineAlert,
  JpSelect,
  JpStack,
  JpTable,
  JpText,
  type JpTableSort,
} from '../index';

@Component({
  selector: 'jp-guide-refresh-program-schedule',
  imports: [
    FormsModule,
    JpButton,
    JpHeading,
    JpInline,
    JpInlineAlert,
    JpSelect,
    JpStack,
    JpTable,
    JpText,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './refresh-program-schedule.html',
})
class RefreshProgramSchedule {
  private readonly destroyRef = inject(DestroyRef);
  private attempts = 0;
  protected readonly columns = [
    { key: 'program', header: 'Program', sortable: true },
    { key: 'time', header: 'Starts' },
    { key: 'room', header: 'Room' },
  ];
  protected readonly filters = [
    { value: 'all', label: 'All rooms' },
    { value: 'Planetarium', label: 'Planetarium' },
    { value: 'River Lab', label: 'River Lab' },
    { value: 'Light Lab', label: 'Light Lab' },
  ];
  protected readonly group = signal('all');
  protected readonly sort = signal<JpTableSort | null>(null);
  protected readonly state = signal<'ready' | 'pending' | 'failed' | 'updated'>(
    'ready',
  );
  private readonly rows = signal([
    {
      id: 1,
      program: 'Saturn and its rings',
      time: '10:30 a.m.',
      room: 'Planetarium',
    },
    {
      id: 2,
      program: 'Build a river bend',
      time: '11 a.m.',
      room: 'River Lab',
    },
  ]);
  protected readonly visibleRows = computed(() => {
    const group = this.group();
    const sort = this.sort();
    const rows = this.rows().filter(
      (row) => group === 'all' || row.room === group,
    );
    if (sort?.key === 'program') {
      const direction = sort.direction === 'asc' ? 1 : -1;
      rows.sort(
        (left, right) => direction * left.program.localeCompare(right.program),
      );
    }
    return rows;
  });

  protected async refresh(): Promise<void> {
    if (this.state() === 'pending') return;
    this.state.set('pending');
    this.attempts++;
    await new Promise<void>((resolve) => setTimeout(resolve, 450));
    if (this.destroyRef.destroyed) return;

    if (this.attempts === 1) {
      this.state.set('failed');
      return;
    }

    if (this.attempts === 2) {
      this.rows.update((rows) => [
        ...rows,
        {
          id: 3,
          program: 'Make a colored shadow',
          time: '2 p.m.',
          room: 'Light Lab',
        },
      ]);
    }
    this.state.set('updated');
  }
}

const meta = {
  title: 'Compositions/Refresh Program Schedule',
  component: RefreshProgramSchedule,
} satisfies Meta<RefreshProgramSchedule>;

export default meta;
type Story = StoryObj<RefreshProgramSchedule>;

export const Default: Story = {};

export const RefreshAndRetry: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const filter = canvas.getByRole('combobox', { name: 'Program room' });
    await userEvent.click(filter);
    await userEvent.click(
      await canvas.findByRole('option', { name: 'Light Lab' }),
    );
    await expect(
      await canvas.findByText('No programs in this room'),
    ).toBeVisible();
    await userEvent.click(filter);
    await userEvent.click(
      await canvas.findByRole('option', { name: 'All rooms' }),
    );
    await userEvent.click(
      canvas.getByRole('button', { name: 'Refresh programs' }),
    );
    await expect(canvas.getByText('Saturn and its rings')).toBeVisible();
    await expect(
      await canvas.findByText('The program schedule could not be refreshed.'),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Retry refresh' }),
    );
    await expect(await canvas.findByText('Programs updated.')).toBeVisible();
    await expect(canvas.getByText('Make a colored shadow')).toBeVisible();
  },
};
