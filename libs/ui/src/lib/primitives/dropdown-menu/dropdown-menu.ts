import {
  afterRenderEffect,
  booleanAttribute,
  DestroyRef,
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import { injectGeneratedId } from '../shared/generated-id';
import { getActiveElement, getFocusableElements } from '../shared/focus-trap';

import {
  claimOverlayEvent,
  positionOverlay,
  registerOverlay,
} from '../shared/overlay-manager';

@Directive({
  selector: '[jpDropdownTrigger]',
  standalone: true,
  host: {
    '(click)': 'onClick($event)',
    '[attr.aria-haspopup]': '"menu"',
    '[attr.aria-expanded]': 'menu.open()',
    '[attr.aria-controls]': 'menu.menuId',
  },
})
export class JpDropdownTrigger {
  readonly menu = inject(JpDropdownMenu);

  onClick(event: Event): void {
    event.stopPropagation();
    this.menu.toggle();
  }
}

@Directive({
  selector: '[jpDropdownMenuItem]',
  standalone: true,
  host: {
    class: 'jp-dropdown-menu__item',
    role: 'menuitem',
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.tabindex]': 'disabled() ? -1 : 0',
    '(click)': 'onClick($event)',
    '(keydown)': 'onKeydown($event)',
  },
})
export class JpDropdownMenuItem {
  private readonly menu = inject(JpDropdownMenu);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly itemSelect = output<void>();

  onClick(event: Event): void {
    if (this.disabled()) {
      event.preventDefault();
      return;
    }
    this.itemSelect.emit();
    this.menu.close();
  }

  onKeydown(event: KeyboardEvent): void {
    this.menu.onItemKeydown(event, this.host.nativeElement);
  }
}

@Component({
  selector: 'jp-dropdown-menu',
  templateUrl: './dropdown-menu.html',
  styleUrl: './dropdown-menu.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'jp-dropdown-menu',
    '[class.jp-dropdown-menu--open]': 'open()',
    '(document:keydown)': 'onDocumentKeydown($event)',
    '(document:pointerdown)': 'onDocumentPointerDown($event)',
  },
})
export class JpDropdownMenu {
  private overlayCleanup?: () => void;
  private readonly destroyRef = inject(DestroyRef);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private lastOpen = false;
  private previousFocus: HTMLElement | null = null;

  readonly open = input(false, { transform: booleanAttribute });
  readonly openChange = output<boolean>();
  readonly menuLabel = input<string>();

  readonly menuId = injectGeneratedId('jp-dropdown-menu');

  constructor() {
    this.destroyRef.onDestroy(() => this.overlayCleanup?.());
    // Focus must wait until the panel is rendered without [hidden];
    // a microtask in toggle() would run before change detection.
    afterRenderEffect(() => {
      const isOpen = this.open();
      if (isOpen && !this.overlayCleanup) {
        const host = this.host.nativeElement;
        const panel = host.querySelector<HTMLElement>(
          '.jp-dropdown-menu__panel',
        );
        const anchor = host.querySelector<HTMLElement>('[jpdropdowntrigger]');
        if (panel && anchor) {
          const unregister = registerOverlay(this, host.ownerDocument);
          const toolbar = host.parentElement?.closest('[role="toolbar"]');
          // A visible action can move the More trigger without resizing it.
          const resizeTargets = toolbar
            ? [toolbar, ...Array.from(toolbar.children)]
            : [];
          const unposition = positionOverlay(
            panel,
            anchor,
            'bottom',
            resizeTargets,
          );
          this.overlayCleanup = () => {
            unposition();
            unregister();
          };
        }
      }
      if (!isOpen) {
        this.overlayCleanup?.();
        this.overlayCleanup = undefined;
      }

      if (isOpen && !this.lastOpen) {
        const trigger = this.host.nativeElement.querySelector<HTMLElement>(
          '[jpdropdowntrigger]',
        );
        // Safari pointer clicks need not focus the button. Restore its actual
        // trigger rather than an unrelated element that happened to be active.
        this.previousFocus = trigger
          ? (getFocusableElements(trigger)[0] ?? trigger)
          : null;
        this.focusFirstItem();
      }

      if (!isOpen && this.lastOpen) {
        this.restoreFocus();
      }

      this.lastOpen = isOpen;
    });
  }

  /**
   * Return focus to the trigger when the menu closes while focus is still
   * inside it (Escape or item selection), matching the APG menu-button
   * pattern. Skipped when the user closed the menu by clicking elsewhere so
   * we never steal focus from wherever they clicked.
   */
  private restoreFocus(): void {
    const trigger = this.previousFocus;
    this.previousFocus = null;
    if (!trigger) {
      return;
    }
    const hostEl = this.host.nativeElement;
    const active = getActiveElement(hostEl);
    if (
      active === null ||
      active === hostEl.ownerDocument.body ||
      hostEl.contains(active)
    ) {
      if (trigger.isConnected) trigger.focus();
    }
  }

  toggle(): void {
    this.openChange.emit(!this.open());
  }

  close(): void {
    if (this.open()) {
      this.openChange.emit(false);
    }
  }

  focusFirstItem(): void {
    const panel = this.host.nativeElement.querySelector(
      '.jp-dropdown-menu__panel',
    ) as HTMLElement | null;
    if (!panel) {
      return;
    }
    this.menuItems(panel)[0]?.focus();
  }

  onItemKeydown(event: KeyboardEvent, current: HTMLElement): void {
    const panel = this.host.nativeElement.querySelector(
      '.jp-dropdown-menu__panel',
    ) as HTMLElement | null;
    if (!panel) {
      return;
    }

    const focusables = this.menuItems(panel);
    const index = focusables.indexOf(current);
    if (index < 0) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusables[(index + 1) % focusables.length]?.focus();
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusables[(index - 1 + focusables.length) % focusables.length]?.focus();
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      focusables[0]?.focus();
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      focusables[focusables.length - 1]?.focus();
      return;
    }

    if (event.key === 'Escape') this.onDocumentKeydown(event);
  }

  private menuItems(panel: HTMLElement): HTMLElement[] {
    // A composite such as JpToolbar sets its menu items to tabindex=-1.
    const items = panel.querySelectorAll<HTMLElement>(
      '[data-jp-dropdown-programmatic-item]:not(:disabled)',
    );
    return items.length ? Array.from(items) : getFocusableElements(panel);
  }

  onDocumentKeydown(event: KeyboardEvent): void {
    if (
      event.key === 'Escape' &&
      this.open() &&
      claimOverlayEvent(this, event, this.host.nativeElement.ownerDocument)
    ) {
      event.preventDefault();
      this.close();
    }
  }

  onDocumentPointerDown(event: PointerEvent): void {
    if (!this.open()) {
      return;
    }
    const host = this.host.nativeElement;
    if (
      event.target &&
      !event.composedPath().includes(host) &&
      claimOverlayEvent(this, event, host.ownerDocument)
    ) {
      this.close();
    }
  }
}
