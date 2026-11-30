import { museumAnswer } from '@jp-design-system/ui/primitives/science-museum.example';
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  inject,
} from '@angular/core';
import {
  JpAssistantPanel,
  JpAssistantService,
  JpAssistantTrigger,
  JpButton,
  JpHeading,
  JpInline,
  JpCard,
  type JpAssistantContext,
} from '@jp-design-system/ui';

@Component({
  selector: 'app-assistant-page',
  imports: [
    JpInline,
    JpCard,
    JpHeading,
    JpButton,
    JpAssistantPanel,
    JpAssistantTrigger,
  ],
  templateUrl: './assistant.page.html',
  styleUrl: './assistant.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssistantPage implements OnDestroy {
  private readonly assistant = inject(JpAssistantService);

  lastReply = 'None yet';

  readonly deploymentContext: JpAssistantContext = {
    label: 'Discovery Day',
    description: 'October 19, 2026 at Riverbend Science Museum.',
    entityType: 'event',
    entityId: 'RD-1019',
  };

  readonly tableRowContext: JpAssistantContext = {
    label: 'Educator Maya Chen',
    description: 'Planetarium educator · On duty',
    entityType: 'educator',
    entityId: '642547',
  };

  readonly filterContext: JpAssistantContext = {
    label: 'Program filters',
    description: 'All museum educators',
    entityType: 'filters',
  };

  ngOnDestroy(): void {
    // Panel only mounts on this route; clear root service state so returning
    // does not remount an already-open panel with a stale conversation.
    this.assistant.close();
    this.assistant.clearContext();
    this.assistant.clearMessages();
  }

  seedToneDemo(): void {
    this.assistant.open({ clearMessages: true, context: null });
    this.assistant.addMessage({
      role: 'system',
      content:
        'Discovery Day recorded 784 check-ins across the galleries and labs.',
    });
    this.assistant.addMessage({
      role: 'assistant',
      content: 'The Planetarium, River Lab, and Light Lab ran nine programs.',
    });
    this.assistant.addMessage({
      role: 'user',
      content: 'What programs ran on Discovery Day?',
    });
  }

  onMessageSubmit(content: string): void {
    this.lastReply = content;
    this.assistant.addMessage({
      role: 'assistant',
      content: museumAnswer(content),
    });
  }
}
