import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { FormsModule, type NgForm } from '@angular/forms';
import { expect, userEvent } from 'storybook/test';
import { JpAppShell } from './app-shell/app-shell';
import { JpAppShellNavItem } from './app-shell/app-shell-nav-item';
import { JpButton } from './button/button';
import { JpCard } from './card/card';
import { JpCheckbox } from './checkbox/checkbox';
import { JpDisclosure } from './disclosure/disclosure';
import { JpHeading } from './heading/heading';
import { JpInput } from './input/input';
import { JpSelect } from './select/select';
import { JpStack } from './stack/stack';
import { JpSwitch } from './switch/switch';
import { JpTextarea } from './textarea/textarea';

type ControlsFormArgs = {
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  email: string;
  notes: string;
  role: string;
  subscribe: boolean;
  compact: boolean;
};

const meta: Meta<ControlsFormArgs> = {
  title: 'Compositions/Controls Form',
  component: JpAppShell,
  decorators: [
    moduleMetadata({
      imports: [
        FormsModule,
        JpAppShell,
        JpAppShellNavItem,
        JpStack,
        JpHeading,
        JpButton,
        JpCard,
        JpInput,
        JpTextarea,
        JpSelect,
        JpCheckbox,
        JpDisclosure,
        JpSwitch,
      ],
    }),
  ],
  args: {
    sidebarCollapsed: false,
    mobileNavOpen: false,
    email: 'visitor@riverbend.example',
    notes: '',
    role: 'editor',
    subscribe: true,
    compact: false,
  },
  render: (args) => {
    const sidebarCollapsed = signal(Boolean(args.sidebarCollapsed));
    const mobileNavOpen = signal(Boolean(args.mobileNavOpen));
    const defaults = {
      email: args.email,
      notes: args.notes,
      role: args.role,
      subscribe: args.subscribe,
    };
    const saved = signal<typeof defaults | null>({ ...defaults });
    const feedback = signal('');
    return {
      props: {
        ...args,
        sidebarCollapsed,
        mobileNavOpen,
        saved,
        feedback,
        save(form: NgForm) {
          saved.set({ ...form.value });
          form.form.markAsPristine();
          feedback.set('Visit notes saved in this preview.');
        },
        cancel(form: NgForm) {
          form.resetForm(saved() ?? defaults);
          feedback.set('Changes canceled.');
        },
        reset(form: NgForm) {
          form.resetForm(defaults);
          feedback.set('Default schedule restored.');
        },
        deleteSchedule(form: NgForm) {
          saved.set(null);
          form.resetForm(defaults);
          feedback.set('Saved schedule removed from this preview.');
        },
        roleOptions: [
          { value: 'admin', label: 'Manager' },
          { value: 'editor', label: 'Program coordinator' },
          { value: 'viewer', label: 'Visitor' },
        ],
        onSidebarCollapsedChange(next: boolean) {
          sidebarCollapsed.set(next);
        },
        onMobileNavOpenChange(next: boolean) {
          mobileNavOpen.set(next);
        },
      },
      template: `
      <style>
.schedule-editor {
  box-sizing: border-box;
  max-inline-size: 48rem;
  margin-inline: auto;
  padding: 32px 24px;
}
.schedule-editor__header {
  margin-block-end: 24px;
}
.schedule-editor p {
  margin: 0;
  color: var(--jp-color-text-secondary);
  font-size: var(--jp-font-size-body-sm);
  line-height: var(--jp-font-line-height-normal);
}
.schedule-editor__header p {
  margin-block-start: 8px;
}
.schedule-editor__fields {
  display: grid;
  gap: var(--jp-space-lg);
}
.schedule-editor h2 {
  margin: 0;
  font-size: var(--jp-font-size-body);
  font-weight: var(--jp-font-weight-semibold);
  line-height: var(--jp-font-line-height-normal);
}
.schedule-editor__contact {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: 20px;
}
.schedule-editor__contact > * {
  min-inline-size: 0;
}
.schedule-editor__messages {
  display: grid;
  gap: 4px;
}
.schedule-editor__messages p {
  padding-inline-start: calc(
    var(--jp-size-selection-control) + var(--jp-space-xs)
  );
  font-size: var(--jp-font-size-caption);
}
.schedule-editor__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  inline-size: 100%;
}
.schedule-editor__feedback {
  flex-basis: 100%;
}
.schedule-editor__feedback:empty {
  display: none;
}
.schedule-editor__reset {
  margin-inline-start: auto;
}
.schedule-editor__danger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-block: 24px;
}
.schedule-editor__danger h2 {
  font-size: var(--jp-font-size-body-sm);
  font-weight: var(--jp-font-weight-medium);
}
.schedule-editor__danger p {
  max-inline-size: 29rem;
  margin-block-start: 4px;
  font-size: var(--jp-font-size-caption);
}
.schedule-editor__delete {
  flex: none;
  --jp-color-button-ghost-fg: var(--jp-color-state-error-border);
  --jp-color-button-ghost-fg-hover: var(--jp-color-state-error-border);
}
.schedule-editor__preview {
  border-block-start: 1px solid var(--jp-color-border-subtle);
  padding-block: 16px;
  color: var(--jp-color-text-secondary);
  font-size: var(--jp-font-size-body-sm);
}
@media (width <= 48rem) {
  .schedule-editor {
    padding: 24px 16px;
  }
  .schedule-editor__fields {
    gap: 20px;
  }
  .schedule-editor__contact {
    grid-template-columns: minmax(0, 1fr);
  }
  .schedule-editor__danger {
    flex-wrap: wrap;
    gap: 8px;
  }
}
      </style>
      <jp-app-shell
        [sidebarCollapsed]="sidebarCollapsed()"
        [mobileNavOpen]="mobileNavOpen()"
        (sidebarCollapsedChange)="onSidebarCollapsedChange($event)"
        (mobileNavOpenChange)="onMobileNavOpenChange($event)"
      >
        <span jpAppShellBrand>Riverbend Science Museum</span>
      <nav jpAppShellSidebar>
          <jp-stack gap="2xs">
            <jp-app-shell-nav-item
              href="#settings"
              [active]="true"
              (click)="$event.preventDefault()"
            >
              <svg jpAppShellNavIcon viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/>
                <line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/>
                <line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>
                <line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/>
                <line x1="17" y1="16" x2="23" y2="16"/>
              </svg>
              Settings
            </jp-app-shell-nav-item>
            <jp-app-shell-nav-item
              href="#profile"
              (click)="$event.preventDefault()"
            >
              <svg jpAppShellNavIcon viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              Educator profile
            </jp-app-shell-nav-item>
          </jp-stack>
        </nav>

        <main jpAppShellMain>
<div class="schedule-editor">
  <header class="schedule-editor__header">
    <jp-heading as="h1">Schedule form</jp-heading>
    <p>Update the schedule and manager contact details.</p>
  </header>

  <form
    #scheduleForm="ngForm"
    (ngSubmit)="save(scheduleForm)"
    [attr.data-jp-density]="compact ? 'compact' : null"
  >
    <jp-card title="Manager contact">
    <div class="schedule-editor__fields">
      <p>The contact for this program's schedule.</p>
      <div class="schedule-editor__contact">
        <jp-input
          label="Email"
          type="email"
          placeholder="visitor@riverbend.example"
          hint="Your archive account uses this address."
          [(ngModel)]="email"
          name="email"
        />
        <jp-select
          label="Archive role"
          [options]="roleOptions"
          [(ngModel)]="role"
          name="role"
        />
      </div>
      <jp-textarea
        label="Your visit notes"
        placeholder="Add program changes or reminders for the museum team."
        rows="3"
        [(ngModel)]="notes"
        name="notes"
      />
      <div class="schedule-editor__messages">
        <jp-checkbox [(ngModel)]="subscribe" name="subscribe">
          Get Discovery Day updates
        </jp-checkbox>
        <p>Updates about your Museum collection.</p>
      </div>
    </div>
    <div jpCardActions class="schedule-editor__footer">
      <jp-button variant="primary" type="submit">Save</jp-button>
      <jp-button variant="ghost" type="button" (click)="cancel(scheduleForm)">Cancel</jp-button>
      <jp-button class="schedule-editor__reset" variant="ghost" type="button" (click)="reset(scheduleForm)"
        >Reset</jp-button
      >
      <p class="schedule-editor__feedback" role="status">{{ feedback() }}</p>
    </div>
    </jp-card>
  </form>

  <section
    class="schedule-editor__danger"
    aria-labelledby="delete-schedule-heading"
  >
    <div>
      <h2 id="delete-schedule-heading">Delete schedule</h2>
      <p>
        Remove this program's saved schedule. Educator profiles stay in the museum
        schedule.
      </p>
    </div>
    <jp-button class="schedule-editor__delete" variant="ghost" type="button" [disabled]="!saved()" (click)="deleteSchedule(scheduleForm)"
      >Delete schedule</jp-button
    >
  </section>

  <jp-disclosure class="schedule-editor__preview" title="Preview settings">
    <jp-switch [(ngModel)]="compact" name="compact">Compact density</jp-switch>
  </jp-disclosure>
</div>

        </main>
      </jp-app-shell>
    `,
    };
  },
};

export default meta;
type Story = StoryObj<ControlsFormArgs>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('jp-app-shell')).toBeTruthy();
    await expect(
      canvasElement.querySelector('jp-button.jp-button--primary'),
    ).toBeTruthy();
    const email = canvasElement.querySelector(
      'jp-input input',
    ) as HTMLInputElement | null;
    await expect(email).toBeTruthy();
    if (email) {
      await userEvent.clear(email);
      await userEvent.type(email, 'visitor@riverbend.example');
      await expect(email.value).toBe('visitor@riverbend.example');
      email.blur();
      await expect(email).not.toHaveFocus();
    }
  },
};
