import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  JpButton,
  JpCard,
  JpPageHeader,
  JpSchedulingCalendar,
  JpSelect,
  type JpCalendarEvent,
} from '@jp-design-system/ui';

@Component({
  selector: 'app-scheduling-page',
  imports: [
    FormsModule,
    JpButton,
    JpCard,
    JpPageHeader,
    JpSchedulingCalendar,
    JpSelect,
  ],
  templateUrl: './scheduling.page.html',
  styleUrl: './scheduling.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchedulingPage {
  readonly date = signal('2026-10-19');
  readonly view = signal<'day' | 'week'>('week');
  readonly zone = signal('America/New_York');
  readonly zones = [
    { value: 'America/New_York', label: 'America/New_York' },
    { value: 'UTC', label: 'UTC' },
    { value: 'Europe/London', label: 'Europe/London' },
  ];
  readonly state = signal<'ready' | 'loading' | 'error'>('ready');
  readonly selected = signal<JpCalendarEvent | null>(null);
  readonly appointments: readonly JpCalendarEvent[] = [
    {
      id: 'planning',
      title: 'Review visit notes',
      start: '2026-10-19T09:00:00-04:00',
      end: '2026-10-19T10:30:00-04:00',
      description:
        'Review your notes about the programs you visited on Discovery Day. Example reminder time.',
    },
    {
      id: 'review',
      title: 'Organize exhibit illustrations',
      start: '2026-10-19T09:30:00-04:00',
      end: '2026-10-19T11:00:00-04:00',
      description:
        'Add captions and source credits to the Discovery Day photographs. Example reminder time.',
    },
    {
      id: 'handoff',
      title: 'Review the planetarium schedule',
      start: '2026-10-19T10:00:00-04:00',
      end: '2026-10-19T10:45:00-04:00',
      description:
        'Check the start times for Saturn and its rings. Example reminder time.',
    },
    {
      id: 'office',
      title: 'Finish your visit collection',
      start: '2026-10-20T13:00:00-04:00',
      end: '2026-10-20T14:00:00-04:00',
      description: 'Bring your visit notes and photographs together.',
    },
    {
      id: 'release',
      title: 'Discovery Day project',
      allDay: true,
      start: '2026-10-21',
      end: '2026-10-23',
      description:
        'A personal project to preserve Discovery Day. These are example project dates.',
    },
    {
      id: 'overnight',
      title: 'Late-night recap reading',
      start: '2026-10-22T23:30:00-04:00',
      end: '2026-10-23T01:00:00-04:00',
      description: 'Continues across midnight; each day shows its segment.',
    },
    {
      id: 'first-hour',
      title: 'First photo backup',
      start: '2026-11-01T01:15:00-04:00',
      end: '2026-11-01T01:45:00-04:00',
      description: 'First occurrence of 01:15, UTC−04:00.',
    },
    {
      id: 'second-hour',
      title: 'Second photo backup',
      start: '2026-11-01T01:15:00-05:00',
      end: '2026-11-01T01:45:00-05:00',
      description: 'Second occurrence of 01:15, UTC−05:00.',
    },
  ];
  readonly detail = computed(
    () =>
      this.selected()?.description ??
      'Activate an appointment to inspect its details.',
  );
  showDst(): void {
    this.date.set('2026-11-01');
    this.view.set('day');
    this.zone.set('America/New_York');
    this.state.set('ready');
  }
  reset(): void {
    this.date.set('2026-10-19');
    this.view.set('week');
    this.state.set('ready');
    this.selected.set(null);
  }
}
