import { Component, inject } from '@angular/core';
import {
  JpAnnouncer,
  JpAppShell,
  JpAppShellNavItem,
  JpAssistantMessage,
  JpAssistantPanel,
  JpAssistantService,
  JpAssistantTrigger,
  JpAvatar,
  JpMedia,
  JpToast,
  JpToastOutlet,
  JpToastService,
} from '@jp-design-system/ui';

@Component({
  selector: 'jp-ssr-shell',
  imports: [
    JpAppShell,
    JpAppShellNavItem,
    JpAssistantMessage,
    JpAssistantPanel,
    JpAssistantTrigger,
    JpAvatar,
    JpMedia,
    JpToast,
    JpToastOutlet,
  ],
  template: `
    <jp-app-shell
      [mobileNavOpen]="mobileNavOpen"
      (mobileNavOpenChange)="mobileNavOpen = $event"
    >
      <strong jpAppShellBrand>Match center</strong>
      <nav jpAppShellSidebar aria-label="Match navigation">
        <jp-app-shell-nav-item href="#match-center" active
          >Match center home</jp-app-shell-nav-item
        >
      </nav>
      <p jpAppShellMain id="match-center">Match center content</p>
    </jp-app-shell>
    <jp-avatar name="Cached fixture avatar" src="/image.svg" />
    <jp-media loading="eager" alt="Cached fixture image" src="/image.svg" />
    <button type="button" (click)="announcer.announce('Match ready')">
      Announce status
    </button>
    <jp-assistant-message content="The lineup is ready." />
    <button type="button" jpAssistantTrigger>Open fixture assistant</button>
    <jp-assistant-panel title="Fixture assistant" />
    <jp-toast message="Match saved" />
    <jp-toast-outlet />
  `,
})
export class Fixture {
  mobileNavOpen = false;
  readonly announcer = inject(JpAnnouncer);

  constructor() {
    inject(JpToastService).show({
      message: 'Match entry added',
      durationMs: 0,
    });
    inject(JpAssistantService).addMessage({
      role: 'assistant',
      content: 'Check the batting order.',
    });
  }
}
