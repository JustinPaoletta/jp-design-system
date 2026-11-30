import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  JpButton,
  JpDialog,
  JpDialogActions,
  JpDropdownMenu,
  JpDropdownMenuItem,
  JpDropdownTrigger,
  JpHeading,
  JpInline,
  JpPopover,
  JpPopoverContent,
  JpPopoverTrigger,
  JpStack,
  JpCard,
  JpCopyButton,
  JpText,
  JpToastOutlet,
  JpToastService,
  JpTooltip,
} from '@jp-design-system/ui';

@Component({
  selector: 'app-overlays-page',
  imports: [
    JpStack,
    JpInline,
    JpCard,
    JpCopyButton,
    JpText,
    JpHeading,
    JpButton,
    JpTooltip,
    JpToastOutlet,
    JpDialog,
    JpDialogActions,
    JpPopover,
    JpPopoverTrigger,
    JpPopoverContent,
    JpDropdownMenu,
    JpDropdownTrigger,
    JpDropdownMenuItem,
  ],
  templateUrl: './overlays.page.html',
  styleUrl: './overlays.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverlaysPage {
  private readonly toasts = inject(JpToastService);

  dialogOpen = false;
  popoverOpen = false;
  menuOpen = false;
  lastAction = 'None yet';

  showToast(tone: 'neutral' | 'success' | 'warning' | 'error' | 'info'): void {
    const messages = {
      neutral: 'Schedule update queued',
      success: 'Visit notes saved',
      warning: 'Schedule nearly full',
      error: 'Schedule unavailable',
      info: 'New version available',
    } as const;
    this.toasts.show({ message: messages[tone], tone });
  }

  confirmDelete(): void {
    this.dialogOpen = false;
    this.lastAction = 'Educator removed';
    this.toasts.show({ message: 'Educator removed', tone: 'success' });
  }

  onMenuEdit(): void {
    this.lastAction = 'Edit educator';
  }

  onMenuDelete(): void {
    this.lastAction = 'Remove from collection';
    this.dialogOpen = true;
  }
}
