import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { JP_MESSAGES } from '../../i18n';
import {
  JpDropdownMenu,
  JpDropdownTrigger,
} from '../dropdown-menu/dropdown-menu';
import { JpIcon, type JpIconName } from '../icon/icon';
import { getActiveElement } from '../shared/focus-trap';
import type { JpMenuAction } from '../split-button/split-button';

export interface JpToolbarAction extends JpMenuAction {
  icon?: JpIconName;
  pressed?: boolean;
}

const more = Symbol('More actions');
type ToolbarControl = string | typeof more;

@Component({
  selector: 'jp-toolbar',
  imports: [NgTemplateOutlet, JpDropdownMenu, JpDropdownTrigger, JpIcon],
  templateUrl: './toolbar.html',
  styleUrl: './toolbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JpToolbar {
  private readonly messages = inject(JP_MESSAGES);

  readonly label = input.required<string>();
  /** IDs must be unique and stay the same as actions move or change. */
  readonly actions = input<readonly JpToolbarAction[]>([]);
  readonly moreLabel = input(this.messages.actions.more);
  readonly actionSelected = output<string>();

  private readonly frame = viewChild.required<ElementRef<HTMLElement>>('frame');
  private readonly buttons =
    viewChildren<ElementRef<HTMLButtonElement>>('actionButton');
  private readonly moreButton =
    viewChild<ElementRef<HTMLButtonElement>>('moreButton');
  private readonly sizes = viewChild<ElementRef<HTMLElement>>('sizes');
  private readonly actionSizes =
    viewChildren<ElementRef<HTMLElement>>('actionSize');
  private readonly moreSize = viewChild<ElementRef<HTMLElement>>('moreSize');
  private readonly focused = signal<ToolbarControl | null>(null);
  private readonly focusToRestore = signal<{
    control: ToolbarControl;
    index: number;
  } | null>(null);

  protected readonly measureInBrowser = signal(false);
  protected readonly visibleCount = signal<number | null>(null);
  protected readonly open = signal(false);
  protected readonly moreControl: ToolbarControl = more;
  protected readonly visibleActions = computed(() =>
    this.actions().slice(0, this.visibleCount() ?? this.actions().length),
  );
  protected readonly overflow = computed(() =>
    this.actions().slice(this.visibleCount() ?? this.actions().length),
  );
  private readonly controls = computed(() => {
    const controls: ToolbarControl[] = this.visibleActions()
      .filter((action) => !action.disabled)
      .map((action) => action.id);
    if (this.overflow().length) controls.push(more);
    return controls;
  });
  protected readonly tabStop = computed(() => {
    const focused = this.focused();
    const controls = this.controls();
    return focused !== null && controls.includes(focused)
      ? focused
      : controls[0];
  });

  constructor() {
    let previousActions: readonly JpToolbarAction[] = [];
    effect(() => {
      const actions = this.actions();
      untracked(() => {
        if (
          this.measureInBrowser() &&
          (previousActions.length !== actions.length ||
            previousActions.some(
              (action, index) =>
                action.id !== actions[index].id ||
                Boolean(action.disabled) !== Boolean(actions[index].disabled),
            ))
        ) {
          this.captureFocus(previousActions);
          this.open.set(false);
        }
        previousActions = actions;
      });
    });

    afterNextRender(() => this.measureInBrowser.set(true));
    afterRenderEffect(() => {
      const pending = this.focusToRestore();
      if (!pending) return;
      untracked(() => {
        this.focusToRestore.set(null);
        this.restoreFocus(pending.control, pending.index);
      });
    });

    afterRenderEffect({
      read: (cleanup) => {
        const row = this.sizes()?.nativeElement;
        const moreSize = this.moreSize()?.nativeElement;
        if (!row || !moreSize) return;
        const frame = this.frame().nativeElement;
        const win = frame.ownerDocument.defaultView;
        if (!win) return;

        const actions = this.actions();
        this.moreLabel();
        const actionSizes = this.actionSizes().map((ref) => ref.nativeElement);
        const measure = () =>
          this.updateFit(actions, frame, row, actionSizes, moreSize);
        untracked(measure);

        if (!win.ResizeObserver) {
          win.addEventListener('resize', measure);
          cleanup(() => win.removeEventListener('resize', measure));
          return;
        }

        const observer = new win.ResizeObserver(measure);
        for (const element of [frame, row, ...actionSizes, moreSize]) {
          observer.observe(element, { box: 'border-box' });
        }
        cleanup(() => observer.disconnect());
      },
    });
  }

  protected focus(control: ToolbarControl): void {
    this.focused.set(control);
  }

  protected activate(action: JpToolbarAction): void {
    if (action.disabled) return;
    this.open.set(false);
    this.actionSelected.emit(action.id);
  }

  protected changeOpen(open: boolean): void {
    if (open) this.focus(more);
    this.open.set(open);
  }

  protected onToolbarKeydown(
    event: KeyboardEvent,
    control: ToolbarControl,
  ): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Tab') {
      this.open.set(false);
      return;
    }
    const controls = this.controls();
    const index = controls.indexOf(control);
    if (index < 0) return;

    let next: ToolbarControl;
    switch (event.key) {
      case 'Home':
        next = controls[0];
        break;
      case 'End':
        next = controls[controls.length - 1];
        break;
      case 'ArrowLeft':
      case 'ArrowRight': {
        const frame = this.frame().nativeElement;
        const rtl =
          frame.ownerDocument.defaultView?.getComputedStyle(frame).direction ===
          'rtl';
        const forward = (event.key === 'ArrowRight') !== rtl;
        next =
          controls[
            (index + (forward ? 1 : -1) + controls.length) % controls.length
          ];
        break;
      }
      default:
        return;
    }
    event.preventDefault();
    this.open.set(false);
    this.button(next)?.focus();
  }

  protected onMenuKeydown(
    event: KeyboardEvent,
    menu: JpDropdownMenu,
    item: HTMLButtonElement,
  ): void {
    if (event.key === 'Tab') {
      // Start the browser's Tab navigation at the sole toolbar tab stop.
      this.moreButton()?.nativeElement.focus({ preventScroll: true });
      this.open.set(false);
      return;
    }
    menu.onItemKeydown(event, item);
  }

  private updateFit(
    actions: readonly JpToolbarAction[],
    frame: HTMLElement,
    row: HTMLElement,
    actionSizes: readonly HTMLElement[],
    moreSize: HTMLElement,
  ): void {
    const available = frame.getBoundingClientRect().width;
    const moreWidth = moreSize.getBoundingClientRect().width;
    if (available <= 0 || moreWidth <= 0 || actions !== this.actions()) return;

    const widths = actionSizes.map(
      (element) => element.getBoundingClientRect().width,
    );
    const total = widths.reduce((sum, width) => sum + width, 0);
    // The size row uses the same gap as the toolbar and includes the More button.
    const gap = widths.length
      ? Math.max(
          0,
          (row.getBoundingClientRect().width - total - moreWidth) /
            widths.length,
        )
      : 0;

    let count = widths.length;
    if (total + gap * Math.max(0, count - 1) > available) {
      count = 0;
      let used = moreWidth;
      for (const width of widths) {
        used += gap + width;
        if (used > available) break;
        count++;
      }
    }

    const previous = this.visibleCount();
    if (count === previous) return;
    if (count !== Math.min(previous ?? actions.length, actions.length)) {
      this.captureFocus(actions);
      this.open.set(false);
    }
    this.visibleCount.set(count);
  }

  private button(control: ToolbarControl): HTMLButtonElement | undefined {
    if (control === more) return this.moreButton()?.nativeElement;
    return this.buttons().find(
      (button) => button.nativeElement.dataset['jpToolbarAction'] === control,
    )?.nativeElement;
  }

  private captureFocus(previousActions: readonly JpToolbarAction[]): void {
    if (this.focusToRestore()) return;
    const frame = this.frame().nativeElement;
    const active = getActiveElement(frame);
    if (!active || !frame.contains(active)) return;

    const control =
      active === this.moreButton()?.nativeElement
        ? more
        : active.getAttribute('data-jp-toolbar-action');
    if (control === null) return;
    const index =
      control === more
        ? (this.visibleCount() ?? previousActions.length)
        : previousActions.findIndex((action) => action.id === control);
    this.focusToRestore.set({ control, index: Math.max(0, index) });
  }

  private restoreFocus(control: ToolbarControl, index: number): void {
    const frame = this.frame().nativeElement;
    const activeElement = getActiveElement(frame);
    const { body } = frame.ownerDocument;
    if (
      activeElement &&
      activeElement !== body &&
      !frame.contains(activeElement)
    )
      return;

    const controls = this.controls();
    const visible = this.visibleActions();
    const nearest =
      visible.slice(index).find((action) => !action.disabled) ??
      visible
        .slice(0, index)
        .reverse()
        .find((action) => !action.disabled);
    const target = controls.includes(control)
      ? control
      : this.overflow().some(
            (action) => action.id === control && !action.disabled,
          )
        ? more
        : (nearest?.id ?? controls[0]);

    const element = target === undefined ? frame : this.button(target);
    if (element !== activeElement) element?.focus({ preventScroll: true });
  }
}
