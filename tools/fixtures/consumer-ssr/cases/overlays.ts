import { Component, signal } from '@angular/core';
import {
  JpCommandPalette,
  JpContextMenu,
  JpDialog,
  JpDialogActions,
  JpDrawer,
  JpDropdownMenu,
  JpDropdownMenuItem,
  JpDropdownTrigger,
  JpFocusTrap,
  JpPopover,
  JpPopoverContent,
  JpPopoverTrigger,
  JpTooltip,
} from '@jp-design-system/ui';

@Component({
  selector: 'jp-ssr-overlays',
  imports: [
    JpCommandPalette,
    JpContextMenu,
    JpDialog,
    JpDialogActions,
    JpDrawer,
    JpDropdownMenu,
    JpDropdownMenuItem,
    JpDropdownTrigger,
    JpFocusTrap,
    JpPopover,
    JpPopoverContent,
    JpPopoverTrigger,
    JpTooltip,
  ],
  template: `
    <section aria-label="Roster overlays">
      <jp-dialog
        data-ssr-initial-dialog
        title="Review game notes"
        [open]="initialDialog()"
        (openChange)="initialDialog.set($event)"
      >
        <p>The lineup is ready for review.</p>
        <div jpDialogActions data-ssr-dialog-actions>
          <button type="button" (click)="initialDialog.set(false)">
            Finish review
          </button>
        </div>
      </jp-dialog>

      <button type="button" (click)="drawer.set(true)">
        Open roster drawer
      </button>
      <jp-drawer
        data-ssr-drawer="roster"
        title="Roster drawer"
        [open]="drawer()"
        (openChange)="drawer.set($event)"
      >
        <p>Review the available roster.</p>
        <button jpDrawerActions type="button" (click)="applyRoster()">
          Use roster
        </button>
      </jp-drawer>

      <jp-popover [open]="popover()" (openChange)="setPopover($event)">
        <button jpPopoverTrigger type="button" data-ssr-popover-trigger>
          Open lineup options
        </button>
        <div
          jpPopoverContent
          aria-label="Lineup options"
          data-ssr-popover-content
        >
          <jp-popover [open]="details()" (openChange)="details.set($event)">
            <button jpPopoverTrigger type="button">Open lineup details</button>
            <div jpPopoverContent aria-label="Lineup details">
              Starting lineup
            </div>
          </jp-popover>
        </div>
      </jp-popover>

      <jp-dropdown-menu [open]="menu()" (openChange)="menu.set($event)">
        <button jpDropdownTrigger type="button">Lineup actions</button>
        <button
          jpDropdownMenuItem
          type="button"
          (itemSelect)="result.set('Lineup copied')"
        >
          Copy lineup
        </button>
      </jp-dropdown-menu>

      <jp-tooltip content="Complete the lineup before submitting.">
        <button type="button">Lineup help</button>
      </jp-tooltip>

      <jp-context-menu
        label="Roster entry"
        [actions]="entryActions"
        (actionSelected)="result.set($event)"
      >
        <p>Outfield lineup</p>
      </jp-context-menu>

      <button type="button" (click)="palette.set(true)">
        Open roster commands
      </button>
      <jp-command-palette
        data-ssr-command="roster"
        title="Roster commands"
        searchLabel="Find a roster command"
        [open]="palette()"
        [commands]="commands"
        (openChange)="palette.set($event)"
        (commandSelected)="result.set($event)"
      />

      <div jpFocusTrap data-ssr-focus-trap>
        <button type="button">First lineup action</button>
        <button type="button">Last lineup action</button>
      </div>
      <p data-ssr-overlay-result>{{ result() }}</p>
    </section>
  `,
})
export class Fixture {
  readonly initialDialog = signal(true);
  readonly drawer = signal(false);
  readonly popover = signal(false);
  readonly details = signal(false);
  readonly menu = signal(false);
  readonly palette = signal(false);
  readonly result = signal('');
  readonly entryActions = [{ id: 'view-entry', label: 'View entry' }];
  readonly commands = [{ id: 'edit-roster', label: 'Edit roster' }];

  applyRoster(): void {
    this.result.set('Roster used');
    this.drawer.set(false);
  }

  setPopover(open: boolean): void {
    this.popover.set(open);
    if (!open) this.details.set(false);
  }
}
