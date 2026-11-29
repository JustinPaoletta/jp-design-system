import { Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  JpButton,
  JpInput,
  JpCheckbox,
  JpRadioGroup,
  JpCombobox,
  JpProgress,
  JpTable,
  JpTabs,
  JpTabPanel,
  JpIcon,
  JpLink,
  JpDivider,
  JpDisclosure,
  JpAccordion,
  JpAvatar,
  JpAvatarGroup,
  JpStatusDot,
  JpSpinner,
  JpMeter,
  JpKeyboardHint,
  JpDescriptionList,
  JpCard,
  JpPageHeader,
  JpList,
  JpListItemTemplate,
  JpFormField,
  JpFieldControl,
  JpFormSection,
  JpErrorSummary,
  JpBanner,
  JpDrawer,
  JpCheckboxGroup,
  JpSegmentedControl,
  JpMultiSelect,
  JpSearchField,
  JpPasswordField,
  JpVisuallyHidden,
  JpChecklist,
  JpStepper,
  JpNumberStepper,
  JpSlider,
  JpRangeSlider,
  JpTimeline,
  JpCodeBlock,
  JpInlineCode,
  JpCopyButton,
  JpOverflowChip,
  JpCommandPalette,
  JpContextMenu,
  JpDatePicker,
  JpDateRangePicker,
  JpTimePicker,
  JpFileUpload,
  JpNotificationList,
  JpButtonGroup,
  JpToggleButton,
  JpSplitButton,
  JpToolbar,
  JpInlineEdit,
  JpSkipLink,
  JpLiveAnnouncer,
  JpMedia,
  JpSplitPane,
  JpTableRowDetail,
  parseJpTablePreferences,
  JpTreeView,
  JpTreeTable,
  JpSchedulingCalendar,
  JpReorder,
  JpReorderContent,
  JpCarousel,
  JpCarouselSlide,
  JpChart,
  JpVirtualTable,
  JpAnnouncer,
  type JpUploadItem,
  type JpDateRangeValue,
  type JpRadioOption,
  type JpComboboxOption,
  type JpIconName,
  type JpIconVariant,
  type JpSortableTableColumn,
  type JpTableCellValue,
  type JpTableRowKey,
  type JpTableSort,
  type JpTab,
  type JpToolbarAction,
} from '@jp-design-system/ui';
import {
  JP_DEFAULT_ACCENT,
  type JpAccentFamily,
} from '@jp-design-system/tokens';
@Component({
  selector: 'consumer-contracts',
  imports: [
    JpButton,
    JpInput,
    JpCheckbox,
    JpRadioGroup,
    JpCombobox,
    JpProgress,
    JpTable,
    JpTabs,
    JpTabPanel,
    FormsModule,
    ReactiveFormsModule,
    JpIcon,
    JpLink,
    JpDivider,
    JpDisclosure,
    JpAccordion,
    JpAvatar,
    JpAvatarGroup,
    JpStatusDot,
    JpSpinner,
    JpMeter,
    JpKeyboardHint,
    JpDescriptionList,
    JpCard,
    JpPageHeader,
    JpList,
    JpListItemTemplate,
    JpFormField,
    JpFieldControl,
    JpFormSection,
    JpErrorSummary,
    JpBanner,
    JpDrawer,
    JpCheckboxGroup,
    JpSegmentedControl,
    JpMultiSelect,
    JpSearchField,
    JpPasswordField,
    JpVisuallyHidden,
    JpChecklist,
    JpStepper,
    JpNumberStepper,
    JpSlider,
    JpRangeSlider,
    JpTimeline,
    JpCodeBlock,
    JpInlineCode,
    JpCopyButton,
    JpOverflowChip,
    JpCommandPalette,
    JpContextMenu,
    JpDatePicker,
    JpDateRangePicker,
    JpTimePicker,
    JpFileUpload,
    JpNotificationList,
    JpButtonGroup,
    JpToggleButton,
    JpSplitButton,
    JpToolbar,
    JpInlineEdit,
    JpSkipLink,
    JpLiveAnnouncer,
    JpMedia,
    JpSplitPane,
    JpTableRowDetail,
    JpTreeView,
    JpTreeTable,
    JpSchedulingCalendar,
    JpReorder,
    JpReorderContent,
    JpCarousel,
    JpCarouselSlide,
    JpChart,
    JpVirtualTable,
  ],
  template: `
    <main [attr.data-jp-accent]="accent">
      <jp-page-header title="Package consumer"
        ><span jpPageMeta>Preview</span></jp-page-header
      >
      <a jpLink href="#settings">Settings</a
      ><jp-icon name="check" label="Complete" />
      <jp-icon [name]="previousIconName" />
      <jp-icon
        name="calendar"
        [variant]="calendarIconVariant"
        accentColor="#7CA7FF"
      />
      <jp-divider decorative /><jp-keyboard-hint [keys]="['Control', 'K']" />
      <jp-avatar name="Package Consumer" /><jp-avatar-group
        label="Reviewers"
        [people]="people"
        [max]="1"
      />
      <jp-status-dot tone="success" label="Online" /><jp-spinner
        label="Refreshing"
      />
      <jp-meter label="Storage" [value]="40" />
      <jp-card title="Details"
        ><jp-description-list [items]="details" /><button
          jpCardActions
          type="button"
        >
          Edit
        </button></jp-card
      >
      <jp-list [items]="listItems"
        ><ng-template jpListItem let-item
          ><span>{{ item.title }}</span></ng-template
        ></jp-list
      >
      <jp-accordion id="consumer-settings" label="Settings"
        ><jp-disclosure title="Advanced">Details</jp-disclosure></jp-accordion
      >
      <jp-form-section legend="Preferences"
        ><jp-form-field controlId="consumer-native" label="Native field"
          ><input jpFieldControl /></jp-form-field
      ></jp-form-section>
      <jp-error-summary [errors]="fieldErrors" />
      <jp-banner title="Preview" message="Ready for integration testing" />
      <jp-drawer
        title="Details"
        [open]="drawerOpen"
        (openChange)="drawerOpen = $event"
        ><button jpDrawerActions type="button">Done</button></jp-drawer
      >
      <jp-checkbox-group
        label="Access"
        [options]="ownerOptions"
        [(ngModel)]="memberValues"
      />
      <jp-segmented-control
        label="Owner"
        [options]="ownerOptions"
        [(ngModel)]="segment"
      />
      <jp-multi-select
        label="Members"
        [options]="ownerOptions"
        [(ngModel)]="memberValues"
      />
      <jp-search-field label="Search" [(ngModel)]="query" />
      <jp-password-field label="Password" [(ngModel)]="password" />
      <span jpVisuallyHidden>Accessible extra context</span>
      <jp-checklist
        label="Tasks"
        [items]="[{ id: 'task', label: 'Task' }]"
        [(ngModel)]="memberValues"
      />
      <jp-stepper
        label="Setup"
        currentId="details"
        [steps]="[{ id: 'details', label: 'Details' }]"
      />
      <jp-number-stepper
        label="Seats"
        [min]="1"
        [max]="10"
        [(ngModel)]="numericValue"
      />
      <jp-slider label="Volume" [(ngModel)]="numericValue" />
      <jp-range-slider label="Budget" [(ngModel)]="rangeValue" />
      <jp-timeline
        label="Activity"
        [events]="[{ id: 'created', title: 'Created' }]"
      />
      <code jpInlineCode>Example</code
      ><jp-code-block label="Example code" code="const value = 1;" />
      <jp-copy-button text="Example" /><jp-overflow-chip
        label="Other items"
        [items]="[{ id: 'extra', label: 'Extra' }]"
      />
      <jp-date-picker
        label="Date"
        [(ngModel)]="dateValue"
        min="2026-10-01"
        max="2026-10-31"
      />
      <jp-date-range-picker label="Dates" [(ngModel)]="dateRangeValue" />
      <jp-time-picker label="Time" [(ngModel)]="timeValue" [step]="900" />
      <jp-toggle-button label="Favorite" [(ngModel)]="accepted" />
      <jp-button-group label="Actions"
        ><button type="button">Save</button></jp-button-group
      >
      <jp-split-button
        label="Create"
        [actions]="[{ id: 'template', label: 'From template' }]"
      />
      <jp-toolbar label="Roster actions" [actions]="toolbarActions" />
      <jp-context-menu
        label="Project"
        [actions]="[{ id: 'rename', label: 'Rename' }]"
        >Project</jp-context-menu
      >
      <jp-command-palette [commands]="[{ id: 'home', label: 'Home' }]" />
      <jp-inline-edit
        label="Name"
        [value]="name"
        (valueChange)="name = $event"
        [save]="saveInline"
      />
      <jp-file-upload label="Files" [items]="uploadItems" />
      <jp-notification-list
        label="Inbox"
        [items]="[{ id: 'review', title: 'Review', unread: true }]"
      />
      <jp-skip-link target="consumer-native" /><jp-live-announcer />
      <jp-media src="/image.svg" alt="Architecture" caption="Package preview" />
      <jp-split-pane
        id="consumer-split"
        primaryLabel="Overview"
        secondaryLabel="Detail"
        [(size)]="paneSize"
      >
        <p jpSplitPrimary>Overview</p>
        <p jpSplitSecondary>Detail</p>
      </jp-split-pane>
      <jp-table
        id="consumer-advanced-table"
        caption="Advanced table"
        [columns]="columns"
        [rows]="rows"
        columnChooser
        resizable
        stickyHeader
        stickyFirstColumn
        [visibleColumnKeys]="preferences.visibleColumnKeys"
        [columnWidths]="preferences.columnWidths"
        [expandedKeys]="selectedKeys"
        (expandedKeysChange)="selectedKeys = $event"
      >
        <ng-template jpTableRowDetail let-row>{{ row.name }}</ng-template>
      </jp-table>
      <jp-tree-view id="consumer-tree" label="Assets" [nodes]="treeNodes" />
      <jp-tree-table
        id="consumer-tree-table"
        caption="Projects"
        nameHeader="Project"
        [columns]="[{ key: 'owner', header: 'Owner' }]"
        [rows]="treeRows"
      />
      <jp-scheduling-calendar
        label="Appointments"
        [date]="dateValue"
        [events]="[]"
        timeZone="UTC"
      />
      <jp-reorder
        id="consumer-priorities"
        label="Priorities"
        [items]="[
          { id: 'one', label: 'First' },
          { id: 'two', label: 'Second' },
        ]"
      >
        <ng-template jpReorderContent let-item>{{ item.label }}</ng-template>
      </jp-reorder>
      <jp-carousel id="consumer-carousel" label="Reference">
        <ng-template jpCarouselSlide="first" label="First card"
          ><p>First</p></ng-template
        >
        <ng-template jpCarouselSlide="second" label="Second card"
          ><p>Second</p></ng-template
        >
      </jp-carousel>
      <jp-chart
        id="consumer-chart"
        label="Delivery"
        [labels]="['April', 'May']"
        [series]="[{ id: 'team', label: 'Team', values: [12, 18] }]"
      />
      <jp-virtual-table
        label="Inventory"
        [columns]="columns"
        [rows]="rows"
        [selectedKeys]="selectedKeys"
      />
      <jp-input label="Template-driven name" [(ngModel)]="name" />
      <jp-checkbox [(ngModel)]="accepted" [indeterminate]="true"
        >Accept terms</jp-checkbox
      >
      <form [formGroup]="form">
        <jp-input
          label="Project name"
          formControlName="project"
          required
          autocomplete="organization"
        />
        <jp-radio-group
          label="Visibility"
          formControlName="visibility"
          [options]="visibilityOptions"
          required
        />
        <jp-combobox
          label="Owner"
          formControlName="owner"
          [options]="ownerOptions"
          [loading]="false"
          required
        />
        <jp-checkbox formControlName="notifications">Notifications</jp-checkbox>
        <jp-button
          type="submit"
          [loading]="saving"
          loadingLabel="Saving project"
          [disabled]="form.invalid"
          >Save</jp-button
        >
      </form>
      <jp-progress
        label="Import progress"
        [value]="40"
        [max]="100"
        valueText="40 of 100 rows"
      />
      <jp-tabs
        ariaLabel="Project details"
        [tabs]="tabs"
        [(selectedValue)]="activeTab"
      >
        <ng-template jpTabPanel="members">
          <jp-table
            caption="Project members"
            [columns]="columns"
            [rows]="rows"
            rowKey="id"
            [selectable]="true"
            [selectedKeys]="selectedKeys"
            (selectionChange)="selectedKeys = $event"
            [sort]="sort"
            (sortChange)="sort = $event"
          />
        </ng-template>
        <ng-template jpTabPanel="settings">Project settings</ng-template>
      </jp-tabs>
    </main>
  `,
})
export class ConsumerContracts {
  readonly announcer = inject(JpAnnouncer);
  readonly uploadItems: readonly JpUploadItem[] = [];
  readonly toolbarActions: readonly JpToolbarAction[] = [
    { id: 'add', label: 'Add player', icon: 'plus' },
    { id: 'pin', label: 'Pin lineup', pressed: true },
    { id: 'publish', label: 'Publish lineup', disabled: true },
  ];
  dateValue = '2026-10-10';
  dateRangeValue: JpDateRangeValue = ['2026-10-10', '2026-10-12'];
  timeValue = '09:00';
  readonly saveInline = async (
    _value: string,
    _signal: AbortSignal,
  ): Promise<void> => undefined;
  readonly people = [
    { id: 'one', name: 'Package Consumer' },
    { id: 'two', name: 'Reviewer' },
  ];
  readonly details = [{ term: 'Region', description: 'us-east-1' }];
  readonly listItems = [{ id: 'one', title: 'Package consumer' }];
  readonly fieldErrors = [
    { controlId: 'consumer-native', message: 'Enter a value' },
  ];
  drawerOpen = false;
  memberValues: readonly string[] = [];
  numericValue: number | null = 3;
  rangeValue: readonly [number, number] = [10, 30];
  segment = 'justin';
  query = '';
  password = '';
  readonly previousIconName: JpIconName = 'arrow-start';
  readonly calendarIconVariant: JpIconVariant = 'two-tone';
  accent: JpAccentFamily = JP_DEFAULT_ACCENT;
  name = 'Package consumer';
  accepted = false;
  saving = false;
  readonly form = new FormGroup({
    project: new FormControl('Smoke project', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    visibility: new FormControl('private', { nonNullable: true }),
    owner: new FormControl('justin', { nonNullable: true }),
    notifications: new FormControl(true, { nonNullable: true }),
  });
  readonly visibilityOptions: JpRadioOption[] = [
    { value: 'private', label: 'Private' },
    { value: 'team', label: 'Team' },
  ];
  readonly ownerOptions: JpComboboxOption[] = [
    { value: 'justin', label: 'Justin' },
    { value: 'team', label: 'Team' },
  ];
  readonly columns: JpSortableTableColumn[] = [
    { key: 'name', header: 'Member', sortable: true },
  ];
  readonly rows: Record<string, JpTableCellValue>[] = [
    { id: 'justin', name: 'Justin' },
  ];
  selectedKeys: JpTableRowKey[] = [];
  sort: JpTableSort | null = null;
  readonly tabs: JpTab[] = [
    { value: 'members', label: 'Members' },
    { value: 'settings', label: 'Settings' },
  ];
  activeTab = 'members';
  paneSize = 40;
  readonly preferences = parseJpTablePreferences(null, this.columns);
  readonly treeNodes = [
    {
      key: 'root',
      label: 'Root',
      children: [{ key: 'child', label: 'Child' }],
    },
  ];
  readonly treeRows = [
    {
      key: 'root',
      label: 'Root',
      cells: { owner: 'Team' },
      children: [{ key: 'child', label: 'Child', cells: { owner: 'Team' } }],
    },
  ];
}
