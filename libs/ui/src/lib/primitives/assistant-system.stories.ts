import { museumAnswer } from './science-museum.example';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { expect, userEvent } from 'storybook/test';
import { Component, inject } from '@angular/core';
import { JpAppShell } from './app-shell/app-shell';
import { JpAppShellNavItem } from './app-shell/app-shell-nav-item';
import { JpAssistantPanel } from './assistant/assistant-panel';
import { JpAssistantTrigger } from './assistant/assistant-trigger';
import { JpAssistantService } from './assistant/assistant.service';
import { JpButton } from './button/button';
import { JpHeading } from './heading/heading';
import { JpInline } from './inline/inline';
import { JpCard } from './card/card';

@Component({
  selector: 'jp-assistant-composition-host',
  standalone: true,
  imports: [
    JpAppShell,
    JpAppShellNavItem,
    JpInline,
    JpCard,
    JpHeading,
    JpButton,
    JpAssistantPanel,
    JpAssistantTrigger,
  ],
  styles: [
    `
      .example-page {
        box-sizing: border-box;
        max-inline-size: 60rem;
        margin-inline: auto;
        padding: var(--jp-space-xl) var(--jp-space-lg);
      }
      .example-page__header {
        margin-block-end: var(--jp-space-lg);
      }
      .example-page__header p {
        margin-block: var(--jp-space-xs) 0;
        color: var(--jp-color-text-secondary);
        font-size: var(--jp-font-size-body-sm);
        line-height: var(--jp-font-line-height-normal);
      }
      .example-page__cards {
        display: grid;
        gap: var(--jp-space-lg);
        max-inline-size: 45rem;
      }
      .example-page__cards > .example-page__header {
        margin-block-end: 0;
      }
      .example-page__status {
        margin: 0;
        color: var(--jp-color-text-secondary);
        font-size: var(--jp-font-size-caption);
      }
      @media (width <= 48rem) {
        .example-page {
          padding: var(--jp-space-lg) var(--jp-space-md);
        }
      }
    `,
  ],
  template: `
    <jp-app-shell
      [sidebarCollapsed]="sidebarCollapsed"
      [mobileNavOpen]="mobileNavOpen"
      (sidebarCollapsedChange)="sidebarCollapsed = $event"
      (mobileNavOpenChange)="mobileNavOpen = $event"
    >
      <span jpAppShellBrand>Riverbend Science Museum</span>
      <nav jpAppShellSidebar>
        <jp-app-shell-nav-item
          href="#"
          [active]="true"
          (click)="$event.preventDefault()"
        >
          <svg
            jpAppShellNavIcon
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path
              d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
            />
          </svg>
          Assistant
        </jp-app-shell-nav-item>
      </nav>
      <main jpAppShellMain>
        <div class="example-page">
          <div class="example-page__cards">
            <header class="example-page__header">
              <jp-heading as="h1">Discovery Day companion</jp-heading>
              <p>Ask about the museum and its programs.</p>
            </header>

            <jp-card title="Explore Discovery Day">
              <p>Check program times or plan an accessible visit.</p>
              <jp-inline jpCardActions gap="sm" wrap="true">
                <jp-button
                  type="button"
                  variant="primary"
                  jpAssistantTrigger
                  [jpAssistantContext]="deploymentContext"
                >
                  Ask about your visit
                </jp-button>
                <jp-button
                  type="button"
                  variant="ghost"
                  jpAssistantTrigger
                  [jpAssistantContext]="filterContext"
                  [jpAssistantClearMessages]="true"
                >
                  Ask about your visit
                </jp-button>
              </jp-inline>
            </jp-card>
          </div>
        </div>
      </main>
    </jp-app-shell>

    <jp-assistant-panel
      title="Discovery Day companion"
      emptyTitle="Ask about your visit"
      emptyDescription="Ask about museum hours, program times, or accessibility."
      (messageSubmit)="onSubmit($event)"
    />
  `,
})
class AssistantCompositionHost {
  private readonly assistant = inject(JpAssistantService);

  sidebarCollapsed = false;
  mobileNavOpen = false;

  readonly deploymentContext = {
    label: 'Discovery Day',
    description: 'October 19, 2026 at Riverbend Science Museum.',
    entityType: 'event',
    entityId: 'RD-1019',
  };

  readonly filterContext = {
    label: 'Program filters',
    description: 'All museum educators',
    entityType: 'filters',
  };

  onSubmit(content: string): void {
    this.assistant.addMessage({
      role: 'assistant',
      content: museumAnswer(content),
    });
  }
}

const meta: Meta<JpAppShell> = {
  title: 'Compositions/Assistant System',
  component: JpAppShell,
  decorators: [
    moduleMetadata({
      imports: [AssistantCompositionHost],
    }),
  ],
  render: () => ({
    template: `<jp-assistant-composition-host />`,
  }),
};

export default meta;
type Story = StoryObj<JpAppShell>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('h1')?.textContent).toContain(
      'Discovery Day companion',
    );
    const trigger = Array.from(canvasElement.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Ask about your visit',
    );
    await expect(trigger).toBeTruthy();
    if (trigger) {
      await userEvent.click(trigger);
      await expect(canvasElement.textContent).toContain('Discovery Day');
      await expect(
        canvasElement.querySelector('[role="complementary"]'),
      ).toBeTruthy();
    }
  },
};

/**
 * Same composition rendered with the compact density token set, so spacing on
 * the shell, triggers, and panel tightens while tones and accent signals hold.
 */
export const Compact: Story = {
  globals: {
    density: 'compact',
  },
};
