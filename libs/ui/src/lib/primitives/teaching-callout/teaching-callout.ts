import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { JP_MESSAGES } from '../../i18n';
import { JpDialog } from '../dialog/dialog';
import { JpIcon } from '../icon/icon';
import { JpIconButton } from '../icon-button/icon-button';
import { getFocusableElements } from '../shared/focus-trap';
import { injectGeneratedId } from '../shared/generated-id';
import {
  claimOverlayEvent,
  positionOverlay,
  registerOverlay,
} from '../shared/overlay-manager';
import { watchTeachingTarget } from './teaching-target';

interface TeachingTarget {
  visit: string;
  id: string;
  anchor: HTMLElement | null;
}

@Component({
  selector: 'jp-teaching-callout',
  imports: [JpDialog, JpIcon, JpIconButton, NgTemplateOutlet],
  templateUrl: './teaching-callout.html',
  styleUrl: './teaching-callout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'jp-teaching-callout',
    '[attr.title]': 'null',
    '(keydown)': 'onPanelKeydown($event)',
    '(document:keydown)': 'onDocumentKeydown($event)',
  },
})
export class JpTeachingCallout {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  private readonly target = signal<TeachingTarget | undefined>(undefined);
  private previousFocus: HTMLElement | null = null;
  private sessionOpen = false;

  readonly open = input(false, { transform: booleanAttribute });
  readonly targetId = input.required<string>();
  readonly title = input.required<string>();
  readonly visitId = input<string>();
  readonly opener = input<HTMLElement | null>(null);
  readonly dismissLabel = input(inject(JP_MESSAGES).onboarding.dismiss);
  readonly openChange = output<boolean>();

  protected readonly titleId = injectGeneratedId('jp-teaching-title');
  private readonly visit = computed(() => this.visitId() ?? this.targetId());
  private readonly currentTarget = computed(() => {
    const target = this.target();
    return this.open() && target?.visit === this.visit() ? target : undefined;
  });
  protected readonly modal = computed(
    () => this.currentTarget()?.anchor === null,
  );
  protected readonly anchor = computed(() => {
    const target = this.currentTarget();
    return target?.id === this.targetId() ? target?.anchor : undefined;
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.releaseFocus());

    afterRenderEffect((onCleanup) => {
      if (!this.open()) {
        this.target.set(undefined);
        this.releaseFocus();
        return;
      }
      const doc = this.host.nativeElement.ownerDocument;
      const win = doc.defaultView;
      if (!win) return;
      if (!this.sessionOpen) {
        this.sessionOpen = true;
        const active = doc.activeElement;
        this.previousFocus =
          untracked(this.opener) ??
          (active instanceof win.HTMLElement && active !== doc.body
            ? active
            : null);
      }

      const id = this.targetId();
      const visit = this.visit();
      const previous = untracked(this.target);
      if (previous?.visit === visit && previous.anchor === null) return;
      onCleanup(
        watchTeachingTarget(doc, win, id, (anchor) => {
          const current = untracked(this.target);
          if (
            !current ||
            current.anchor !== anchor ||
            current.id !== id ||
            current.visit !== visit
          )
            this.target.set({ visit, id, anchor });
        }),
      );
    });

    afterRenderEffect((onCleanup) => {
      const panel = this.panel()?.nativeElement;
      const anchor = this.anchor();
      if (!panel || !anchor) return;
      const unregister = registerOverlay(this, panel.ownerDocument);
      const unposition = positionOverlay(panel, anchor, 'bottom', [], true);
      this.heading()?.nativeElement.focus({ preventScroll: true });
      onCleanup(() => {
        unposition();
        unregister();
      });
    });
  }

  protected dismiss(): void {
    this.openChange.emit(false);
  }

  protected onPanelKeydown(event: KeyboardEvent): void {
    if (
      event.key !== 'Tab' ||
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      !this.anchor()
    )
      return;

    const panel = this.panel()?.nativeElement;
    const active = panel?.ownerDocument.activeElement;
    if (!panel?.contains(active ?? null)) return;
    const focusables = getFocusableElements(panel);
    const index = focusables.findIndex((element) => element === active);
    const next = focusables[index + (event.shiftKey ? -1 : 1)];
    // WebKit can skip buttons during native Tab navigation. Keep the
    // controls reachable and use native Tab at the panel boundaries.
    if (next) {
      event.preventDefault();
      next.focus();
    }
  }

  protected onDocumentKeydown(event: KeyboardEvent): void {
    if (
      event.key === 'Escape' &&
      this.anchor() &&
      claimOverlayEvent(this, event, this.host.nativeElement.ownerDocument)
    ) {
      event.preventDefault();
      this.dismiss();
    }
  }

  private releaseFocus(): void {
    const previous = this.previousFocus;
    this.previousFocus = null;
    this.sessionOpen = false;
    if (
      previous?.isConnected &&
      !previous.matches(':disabled') &&
      !previous.closest('[hidden], [inert], [aria-hidden="true"]')
    )
      previous.focus({ preventScroll: true });
  }
}
