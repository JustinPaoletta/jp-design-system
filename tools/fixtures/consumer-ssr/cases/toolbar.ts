import { Component, computed, signal } from '@angular/core';
import { JpToolbar, type JpToolbarAction } from '@jp-design-system/ui';

@Component({
  selector: 'jp-ssr-toolbar',
  imports: [JpToolbar],
  template: `
    <label>Previous roster search <input /></label>
    <div style="inline-size: 19rem; max-inline-size: 100%">
      <jp-toolbar
        label="Lineup editing"
        [actions]="actions()"
        (actionSelected)="selected.set($event)"
      />
    </div>
    <label>Next roster search <input /></label>
    <button type="button" (click)="shortLabel.set(true)">
      Use short action label
    </button>
    <p role="status">{{ selected() }}</p>
  `,
})
export class Fixture {
  readonly selected = signal('');
  readonly shortLabel = signal(false);
  readonly actions = computed<readonly JpToolbarAction[]>(() => [
    {
      id: 'add',
      label: this.shortLabel() ? 'Add' : 'Add player',
      icon: 'plus',
    },
    {
      id: 'publish',
      label: 'Publish the complete postseason lineup and eligibility report',
      disabled: true,
    },
    { id: 'pin', label: 'Pin lineup', pressed: true },
    { id: 'copy', label: 'Copy lineup', icon: 'copy' },
  ]);
}
