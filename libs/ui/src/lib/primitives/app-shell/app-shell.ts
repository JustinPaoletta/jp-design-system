import {
  afterNextRender,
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
  viewChild,
} from '@angular/core';
import { injectGeneratedId } from '../shared/generated-id';
import { JP_MESSAGES } from '../../i18n';
import { getFocusableElements } from '../shared/focus-trap';

const SHELL_MOBILE_MEDIA = '(max-width: 48rem)';

@Component({
  selector: 'jp-app-shell',
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'jp-app-shell',
    '[class.jp-app-shell--collapsed]': 'sidebarCollapsed()',
    '[class.jp-app-shell--mobile-nav-open]': 'mobileNavOpen()',
    '(document:keydown)': 'onDocumentKeydown($event)',
  },
})
export class JpAppShell {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly messages = inject(JP_MESSAGES);
  private readonly destroyRef = inject(DestroyRef);

  private readonly sidebarRef =
    viewChild<ElementRef<HTMLElement>>('sidebarPanel');
  private readonly menuToggleRef =
    viewChild<ElementRef<HTMLButtonElement>>('menuToggle');

  private previousFocus: HTMLElement | null = null;
  private lastMobileNavOpen = false;

  readonly sidebarId = injectGeneratedId('jp-app-shell-sidebar');
  readonly isMobileViewport = signal(false);

  readonly sidebarCollapsed = input(false, { transform: booleanAttribute });
  readonly mobileNavOpen = input(false, { transform: booleanAttribute });
  readonly sidebarLabel = input(this.messages.appShell.sidebarLabel);

  readonly sidebarCollapsedChange = output<boolean>();
  readonly mobileNavOpenChange = output<boolean>();

  /** The main region is inert only while the mobile drawer overlays it. */
  readonly mainInert = computed(
    () => this.mobileNavOpen() && this.isMobileViewport(),
  );
  readonly sidebarInert = computed(
    () => this.isMobileViewport() && !this.mobileNavOpen(),
  );

  constructor() {
    afterNextRender(() => this.observeViewport());
    afterRenderEffect(() => {
      const open = this.mobileNavOpen();
      const mobile = this.isMobileViewport();

      if (open && mobile && !this.lastMobileNavOpen) {
        if (!this.previousFocus) {
          this.previousFocus = this.host.nativeElement.ownerDocument
            .activeElement as HTMLElement | null;
        }
        this.focusFirstInSidebar();
      }

      if ((!open || !mobile) && this.lastMobileNavOpen) {
        const restoreTarget =
          this.previousFocus ?? this.menuToggleRef()?.nativeElement ?? null;
        restoreTarget?.focus();
        this.previousFocus = null;
      }

      this.lastMobileNavOpen = open && mobile;
    });
  }

  private observeViewport(): void {
    const win = this.host.nativeElement.ownerDocument.defaultView;
    const query = win?.matchMedia?.(SHELL_MOBILE_MEDIA);
    if (!query) return;
    this.isMobileViewport.set(query.matches);

    const onChange = (event: MediaQueryListEvent) => {
      this.isMobileViewport.set(event.matches);
      if (!event.matches && this.mobileNavOpen()) {
        this.mobileNavOpenChange.emit(false);
      }
    };
    query.addEventListener('change', onChange);
    this.destroyRef.onDestroy(() =>
      query.removeEventListener('change', onChange),
    );
  }

  toggleSidebar(): void {
    this.sidebarCollapsedChange.emit(!this.sidebarCollapsed());
  }

  toggleMobileNav(): void {
    this.mobileNavOpenChange.emit(!this.mobileNavOpen());
  }

  closeMobileNav(): void {
    if (this.mobileNavOpen()) {
      this.mobileNavOpenChange.emit(false);
    }
  }

  onDocumentKeydown(event: KeyboardEvent): void {
    if (!this.mobileNavOpen() || !this.isMobileViewport()) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeMobileNav();
      return;
    }

    if (event.key === 'Tab') {
      this.trapFocus(event);
    }
  }

  private focusFirstInSidebar(): void {
    const focusables = this.getSidebarFocusables();
    focusables[0]?.focus();
  }

  private trapFocus(event: KeyboardEvent): void {
    const focusables = this.getSidebarFocusables();
    if (focusables.length === 0) {
      event.preventDefault();
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = this.host.nativeElement.ownerDocument.activeElement;

    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
      return;
    }

    if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  private getSidebarFocusables(): HTMLElement[] {
    const sidebar = this.sidebarRef()?.nativeElement;
    if (!sidebar) {
      return [];
    }

    // Reuse the shared focusable-element helper, then drop the collapse
    // toggle: it is display: none at mobile widths, and this list only drives
    // mobile drawer focus management, so focus must land on a visible control.
    return getFocusableElements(sidebar).filter(
      (element) => !element.classList.contains('jp-app-shell__collapse-toggle'),
    );
  }
}
