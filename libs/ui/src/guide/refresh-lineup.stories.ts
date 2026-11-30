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
  selector: 'jp-guide-refresh-lineup',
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
  templateUrl: './refresh-lineup.html',
})
class RefreshLineup {
  private readonly destroyRef = inject(DestroyRef);
  private attempts = 0;
  protected readonly columns = [
    { key: 'player', header: 'Player', sortable: true },
    { key: 'position', header: 'Position' },
    { key: 'group', header: 'Lineup group' },
  ];
  protected readonly filters = [
    { value: 'all', label: 'All players' },
    { value: 'Starting', label: 'Starting lineup' },
    { value: 'Bench', label: 'Bench' },
  ];
  protected readonly group = signal('all');
  protected readonly sort = signal<JpTableSort | null>(null);
  protected readonly state = signal<'ready' | 'pending' | 'failed' | 'updated'>(
    'ready',
  );
  private readonly rows = signal([
    { id: 1, player: 'Casey Rivera', position: 'Catcher', group: 'Starting' },
    { id: 2, player: 'Jordan Lee', position: 'Shortstop', group: 'Starting' },
  ]);
  protected readonly visibleRows = computed(() => {
    const group = this.group();
    const sort = this.sort();
    const rows = this.rows().filter(
      (row) => group === 'all' || row.group === group,
    );
    if (sort?.key === 'player') {
      const direction = sort.direction === 'asc' ? 1 : -1;
      rows.sort(
        (left, right) => direction * left.player.localeCompare(right.player),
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

    this.rows.update((rows) =>
      rows.map((row) => (row.id === 2 ? { ...row, group: 'Bench' } : row)),
    );
    this.state.set('updated');
  }
}

const meta = {
  title: 'Compositions/Refresh Lineup',
  component: RefreshLineup,
} satisfies Meta<RefreshLineup>;

export default meta;
type Story = StoryObj<RefreshLineup>;

export const Default: Story = {};

export const RefreshAndRetry: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const filter = canvas.getByRole('combobox', { name: 'Lineup group' });
    await userEvent.click(filter);
    await userEvent.click(await canvas.findByRole('option', { name: 'Bench' }));
    await expect(
      await canvas.findByText('No players in this group'),
    ).toBeVisible();
    await userEvent.click(filter);
    await userEvent.click(
      await canvas.findByRole('option', { name: 'All players' }),
    );
    await userEvent.click(
      canvas.getByRole('button', { name: 'Refresh lineup' }),
    );
    await expect(canvas.getByText('Casey Rivera')).toBeVisible();
    await expect(
      await canvas.findByText('The lineup could not be refreshed.'),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Retry refresh' }),
    );
    await expect(await canvas.findByText('Lineup updated.')).toBeVisible();
    await expect(canvas.getByText('Jordan Lee')).toBeVisible();
  },
};
