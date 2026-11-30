import { museumAnswer } from '../science-museum.example';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Component, inject } from '@angular/core';
import { JpButton } from '../button/button';
import { JpInline } from '../inline/inline';
import { JpStack } from '../stack/stack';
import { JpText } from '../text/text';
import { JpAssistantMessage } from './assistant-message';
import { JpAssistantPanel } from './assistant-panel';
import { JpAssistantTrigger } from './assistant-trigger';
import { JpAssistantService } from './assistant.service';

@Component({
  selector: 'jp-assistant-story-host',
  standalone: true,
  imports: [JpButton, JpAssistantPanel, JpAssistantTrigger, JpInline, JpStack],
  template: `
    <jp-stack gap="md">
      <jp-inline gap="sm" wrap="true">
        <jp-button
          type="button"
          variant="secondary"
          jpAssistantTrigger
          [jpAssistantContext]="museumContext"
        >
          Ask about your visit
        </jp-button>
        <jp-button type="button" variant="ghost" (click)="seed()">
          Load visit summary
        </jp-button>
        <jp-button type="button" variant="ghost" (click)="openEmpty()">
          Open empty
        </jp-button>
      </jp-inline>
      <jp-assistant-panel
        title="Discovery Day companion"
        emptyTitle="Ask about your visit"
        emptyDescription="Ask about museum hours, program times, or accessibility."
        (messageSubmit)="onSubmit($event)"
        ><jp-stack jpAssistantSuggestions gap="sm"
          ><jp-button
            variant="secondary"
            (click)="ask('Summarize Discovery Day')"
            >Summarize Discovery Day</jp-button
          ><jp-button
            variant="secondary"
            (click)="ask('What programs are on the schedule?')"
            >Review the program schedule</jp-button
          ><jp-button
            variant="secondary"
            (click)="ask('When does the museum open?')"
            >Show museum hours</jp-button
          ></jp-stack
        ></jp-assistant-panel
      >
    </jp-stack>
  `,
})
class AssistantStoryHost {
  private readonly assistant = inject(JpAssistantService);

  readonly museumContext = {
    label: 'Discovery Day',
    description: 'October 19, 2026 at Riverbend Science Museum.',
    entityType: 'event',
    entityId: 'RD-1019',
  };

  seed(): void {
    this.assistant.open({ context: this.museumContext });
    this.assistant.clearMessages();
    this.assistant.addMessage({
      role: 'system',
      content: 'Discovery Day loaded',
    });
    this.assistant.addMessage({
      role: 'assistant',
      content: 'I can share Discovery Day hours and program details.',
    });
    this.assistant.addMessage({
      role: 'user',
      content: 'When does the museum open?',
    });
  }

  openEmpty(): void {
    this.assistant.open({ context: null, clearMessages: true });
  }

  ask(content: string): void {
    this.assistant.addMessage({ role: 'user', content });
    this.onSubmit(content);
  }

  onSubmit(content: string): void {
    this.assistant.addMessage({
      role: 'assistant',
      content: museumAnswer(content),
    });
  }
}

@Component({
  selector: 'jp-assistant-async-story-host',
  imports: [JpButton, JpAssistantPanel, JpInline, JpStack],
  template: `
    <jp-stack gap="md">
      <jp-inline gap="sm" wrap="true">
        <jp-button variant="secondary" (click)="start()"
          >Start response</jp-button
        >
        <jp-button variant="ghost" (click)="start(true)"
          >Show response error</jp-button
        >
      </jp-inline>
      <jp-assistant-panel
        title="Discovery Day companion"
        emptyTitle="Ask about your visit"
        emptyDescription="Ask about museum hours, program times, or accessibility."
        (messageSubmit)="respond()"
        (responseRetry)="retry($event.responseId)"
      />
    </jp-stack>
  `,
})
class AssistantAsyncStoryHost {
  private readonly assistant = inject(JpAssistantService);
  private responseId = 0;
  private shouldFail = false;

  start(failed = false): void {
    this.shouldFail = failed;
    this.assistant.open({ context: null, clearMessages: true });
    this.assistant.addMessage({
      role: 'user',
      content: 'Summarize Discovery Day.',
    });
    this.respond();
  }
  respond(): void {
    this.responseId = this.assistant.beginResponse();
    if (this.shouldFail) {
      this.assistant.failResponse(
        this.responseId,
        'Connection lost. Your question has been preserved.',
      );
    } else {
      this.assistant.updateResponse(
        this.responseId,
        'Checking Discovery Day attendance…',
      );
    }
  }
  retry(id: number): void {
    this.responseId = id;
    this.assistant.completeResponse(
      id,
      'The museum recorded 784 check-ins. Nine programs ran across the Planetarium, River Lab, and Light Lab.',
    );
  }
}

const meta: Meta<JpAssistantPanel> = {
  title: 'Primitives/Assistant/Panel',
  component: JpAssistantPanel,
  parameters: {
    layout: 'fullscreen',
    a11y: { test: 'error' },
  },
  decorators: [
    moduleMetadata({
      imports: [
        JpAssistantPanel,
        JpAssistantMessage,
        JpAssistantTrigger,
        JpButton,
        JpStack,
        JpText,
        AssistantStoryHost,
        AssistantAsyncStoryHost,
      ],
    }),
  ],
};

export default meta;
type Story = StoryObj<JpAssistantPanel>;

/**
 * The dock is `position: fixed` and `100dvh`. Storybook gives that element a
 * transform, so a content-sized docs canvas clips it. Match the canvas to the
 * dock height. Message roles stay content-sized because they have no dock.
 */
const dockedPanelDocs = {
  docs: {
    story: {
      height: '100dvh',
    },
  },
};

/**
 * Message role tones stay neutral: system is muted, assistant sits on a sunken
 * surface, user is a subtle right-aligned bubble. Accent is reserved as a signal
 * elsewhere (context chip + Send button), not on message bodies.
 */
export const MessageRoles: Story = {
  render: () => ({
    template: `
      <div
        class="jp-assistant-panel__message-list"
        style="display:flex;flex-direction:column;gap:0.75rem;max-width:22rem;padding:1rem;"
      >
        <jp-assistant-message messageRole="system" content="Discovery Day loaded" />
        <jp-assistant-message messageRole="assistant" content="Eli Torres led two Light Lab workshops." />
        <jp-assistant-message messageRole="user" content="When does the museum open?" />
      </div>
    `,
  }),
};

/** Empty state shown when the panel is open but no messages exist yet. */
export const EmptyState: Story = {
  parameters: dockedPanelDocs,
  render: () => ({
    template: `<div class="jp-storybook-dock"><jp-assistant-story-host /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const openEmpty = Array.from(canvasElement.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Open empty',
    );
    await userEvent.click(openEmpty as HTMLButtonElement);
    await expect(canvasElement.textContent).toContain('Ask about your visit');
  },
};

/** A seeded conversation covering all three message roles inside the panel. */
export const Conversation: Story = {
  parameters: dockedPanelDocs,
  render: () => ({
    template: `<div class="jp-storybook-dock"><jp-assistant-story-host /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const seed = Array.from(canvasElement.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Load visit summary',
    );
    await userEvent.click(seed as HTMLButtonElement);
    await expect(canvasElement.textContent).toContain(
      'I can share Discovery Day hours and program details.',
    );
    await expect(
      canvasElement.querySelectorAll('jp-assistant-message').length,
    ).toBe(3);
  },
};

/**
 * Opening from a context trigger attaches the accent-signalled context chip and
 * moves focus to the composer. The Send button is disabled until text is typed.
 */
export const ContextTrigger: Story = {
  parameters: dockedPanelDocs,
  render: () => ({
    template: `<div class="jp-storybook-dock"><jp-assistant-story-host /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const trigger = Array.from(canvasElement.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Ask about your visit',
    );
    await userEvent.click(trigger as HTMLButtonElement);

    await expect(canvasElement.textContent).toContain('Discovery Day');
    await expect(
      canvasElement.querySelector('[role="complementary"]'),
    ).toBeTruthy();

    const composer = canvasElement.querySelector(
      '.jp-assistant-panel__composer-input',
    ) as HTMLTextAreaElement;
    await waitFor(() => expect(document.activeElement).toBe(composer));

    const send = canvasElement.querySelector(
      '.jp-assistant-panel__composer-actions button',
    ) as HTMLButtonElement;
    await expect(send.disabled).toBe(true);
  },
};

/**
 * Composer behavior: empty draft cannot send, typing enables Send, and Enter
 * submits (Shift+Enter would insert a newline instead).
 */
export const ComposerInteraction: Story = {
  parameters: dockedPanelDocs,
  render: () => ({
    template: `<div class="jp-storybook-dock"><jp-assistant-story-host /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const trigger = Array.from(canvasElement.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Ask about your visit',
    );
    await userEvent.click(trigger as HTMLButtonElement);

    const composer = canvasElement.querySelector(
      '.jp-assistant-panel__composer-input',
    ) as HTMLTextAreaElement;
    await waitFor(() => expect(composer).toBeTruthy());

    await userEvent.type(composer, 'How many visitors checked in?');
    const send = canvasElement.querySelector(
      '.jp-assistant-panel__composer-actions button',
    ) as HTMLButtonElement;
    await expect(send.disabled).toBe(false);

    await userEvent.keyboard('{Enter}');
    await expect(canvasElement.textContent).toContain(
      'How many visitors checked in?',
    );
    await expect(canvasElement.textContent).toContain(
      '784 check-ins across the galleries and labs',
    );
  },
};

export const PendingAndStreaming: Story = {
  parameters: dockedPanelDocs,
  render: () => ({
    template:
      '<div class="jp-storybook-dock"><jp-assistant-async-story-host /></div>',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Start response' }),
    );
    await expect(canvas.getByRole('progressbar')).toBeInTheDocument();
    await expect(canvasElement.textContent).toContain(
      'Checking Discovery Day attendance',
    );
    await userEvent.click(
      canvas.getByRole('button', { name: 'Stop response' }),
    );
    await expect(canvasElement.textContent).toContain('Response stopped');
    await expect(canvas.queryByRole('progressbar')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Retry' }));
    await expect(canvasElement.textContent).toContain(
      'The museum recorded 784 check-ins.',
    );
    await expect(canvas.queryByRole('progressbar')).toBeNull();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Close assistant' }),
    );
    await userEvent.click(
      canvas.getByRole('button', { name: 'Start response' }),
    );
  },
};

export const FailedAndRetry: Story = {
  parameters: dockedPanelDocs,
  render: () => ({
    template:
      '<div class="jp-storybook-dock"><jp-assistant-async-story-host /></div>',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Show response error' }),
    );
    await expect(canvas.getByRole('alert')).toHaveTextContent(
      'Connection lost',
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Retry' }));
    await expect(canvas.queryByRole('alert')).toBeNull();
    await expect(canvas.queryByRole('progressbar')).toBeNull();
    await expect(canvasElement.textContent).toContain(
      'The museum recorded 784 check-ins.',
    );
    await userEvent.click(
      canvas.getByRole('button', { name: 'Close assistant' }),
    );
    await userEvent.click(
      canvas.getByRole('button', { name: 'Show response error' }),
    );
  },
};
