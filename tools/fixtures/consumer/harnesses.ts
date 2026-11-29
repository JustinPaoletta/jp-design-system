import '@angular/compiler';
import { TestKey } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import {
  JpButton,
  JpChart,
  JpCheckbox,
  JpColorPicker,
  JpCombobox,
  JpDatePicker,
  JpDateRangePicker,
  JpDialog,
  JpDoughnutChart,
  JpDropdownMenu,
  JpDropdownMenuItem,
  JpDropdownTrigger,
  JpFormattedNumberField,
  JpIconButton,
  JpInput,
  JpOnboardingTour,
  JpRadioGroup,
  JpRating,
  JpRatingDisplay,
  JpScatterChart,
  JpSelect,
  JpSwitch,
  JpTable,
  JpTabPanel,
  JpTabs,
  JpTeachingCallout,
  JpTextarea,
  JpToolbar,
  JpVerificationCodeInput,
  type JpDateRangeValue,
  type JpTableSort,
} from '@jp-design-system/ui';
import {
  JpButtonHarness,
  JpChartHarness,
  JpCheckboxHarness,
  JpColorPickerHarness,
  JpComboboxHarness,
  JpDatePickerHarness,
  JpDateRangePickerHarness,
  JpDialogHarness,
  JpDropdownMenuHarness,
  JpFormattedNumberFieldHarness,
  JpIconButtonHarness,
  JpInputHarness,
  JpOnboardingTourHarness,
  JpRadioGroupHarness,
  JpRatingDisplayHarness,
  JpRatingHarness,
  JpSelectHarness,
  JpSwitchHarness,
  JpTableHarness,
  JpTabsHarness,
  JpTeachingCalloutHarness,
  JpTextareaHarness,
  JpToolbarHarness,
  JpVerificationCodeInputHarness,
} from '@jp-design-system/ui/testing';

@Component({
  imports: [
    ReactiveFormsModule,
    JpButton,
    JpCheckbox,
    JpCombobox,
    JpDatePicker,
    JpDateRangePicker,
    JpDialog,
    JpDropdownMenu,
    JpDropdownMenuItem,
    JpDropdownTrigger,
    JpIconButton,
    JpInput,
    JpRadioGroup,
    JpSelect,
    JpSwitch,
    JpTable,
    JpTabPanel,
    JpTabs,
    JpTextarea,
  ],
  template: `
    <jp-button id="save" (click)="lastAction.set('save')">Save</jp-button>
    <jp-icon-button ariaLabel="Edit details" (click)="lastAction.set('edit')"
      >✎</jp-icon-button
    >
    <jp-input label="Name" [formControl]="name" />
    <jp-textarea label="Notes" [formControl]="notes" />
    <jp-select label="Role" [options]="options" [formControl]="role" />
    <jp-checkbox [formControl]="selected">Selected</jp-checkbox>
    <jp-switch [formControl]="enabled">Enabled</jp-switch>
    <jp-radio-group label="Choice" [options]="options" [formControl]="radio" />
    <jp-combobox label="Find role" [options]="options" [formControl]="search" />
    <jp-button (click)="dialogOpen.set(true)">Open details</jp-button>
    <jp-dialog
      title="Details"
      [open]="dialogOpen()"
      (openChange)="dialogOpen.set($event)"
    >
      Details body
    </jp-dialog>
    <jp-dropdown-menu [open]="menuOpen()" (openChange)="menuOpen.set($event)">
      <button jpDropdownTrigger>Actions</button>
      <button jpDropdownMenuItem (itemSelect)="lastAction.set('archive')">
        Archive
      </button>
    </jp-dropdown-menu>
    <jp-table
      caption="Members"
      [columns]="[{ key: 'member', header: 'Member', sortable: true }]"
      [rows]="[{ member: 'Ada' }, { member: 'Grace' }]"
      [sort]="sort()"
      (sortChange)="sort.set($event)"
    />
    <jp-tabs [tabs]="options" [(selectedValue)]="tab">
      <ng-template jpTabPanel="a">First panel</ng-template>
      <ng-template jpTabPanel="b">Second panel</ng-template>
    </jp-tabs>
    <jp-date-picker data-harness-date label="Date" [formControl]="date" />
    <jp-date-range-picker label="Dates" [formControl]="range" />
  `,
})
class CoreHarnessFixture {
  readonly lastAction = signal('');
  readonly name = new FormControl('', { nonNullable: true });
  readonly notes = new FormControl('', { nonNullable: true });
  readonly role = new FormControl('a', { nonNullable: true });
  readonly selected = new FormControl(false, { nonNullable: true });
  readonly enabled = new FormControl(false, { nonNullable: true });
  readonly radio = new FormControl('a', { nonNullable: true });
  readonly search = new FormControl('', { nonNullable: true });
  readonly menuOpen = signal(false);
  readonly dialogOpen = signal(false);
  readonly sort = signal<JpTableSort | null>(null);
  readonly tab = signal('a');
  readonly date = new FormControl('2026-10-10', { nonNullable: true });
  readonly range = new FormControl<JpDateRangeValue>(
    ['2026-10-10', '2026-10-15'],
    { nonNullable: true },
  );
  readonly options = [
    { value: 'a', label: 'Analyst' },
    { value: 'b', label: 'Builder' },
  ];
}

@Component({
  imports: [
    ReactiveFormsModule,
    JpChart,
    JpColorPicker,
    JpDoughnutChart,
    JpFormattedNumberField,
    JpOnboardingTour,
    JpRating,
    JpRatingDisplay,
    JpScatterChart,
    JpTeachingCallout,
    JpToolbar,
    JpVerificationCodeInput,
  ],
  template: `
    <div style="width: 100px">
      <jp-toolbar
        label="Member actions"
        [actions]="[
          { id: 'archive', label: 'Archive member files' },
          { id: 'star', label: 'Star important members', pressed: true },
        ]"
        (actionSelected)="lastAction.set($event)"
      />
    </div>
    <jp-formatted-number-field
      label="Amount"
      locale="de-DE"
      [formControl]="amount"
    />
    <jp-color-picker
      label="Accent color"
      [presets]="[{ label: 'Red', value: '#FF0000' }]"
      [formControl]="color"
    />
    <jp-verification-code-input
      label="Code"
      [length]="6"
      [formControl]="code"
      (completed)="completedCode.set($event)"
    />
    <jp-rating label="Score" [max]="7" clearable [formControl]="rating" />
    <jp-rating-display [value]="3.5" label="Quality" />
    <jp-teaching-callout
      id="example-callout"
      title="Account details"
      [targetId]="target()"
      [open]="calloutOpen()"
      (openChange)="calloutOpen.set($event)"
    >
      Edit the account name.
    </jp-teaching-callout>
    <button type="button" id="first-target">First target</button>
    <button type="button" id="second-target">Second target</button>
    <jp-onboarding-tour
      [steps]="[
        { id: 'first', targetId: 'first-target', title: 'First step' },
        { id: 'second', targetId: 'second-target', title: 'Second step' },
      ]"
      [(activeStepId)]="activeStep"
      (tourEnded)="tourOutcome.set($event.reason + ':' + $event.stepId)"
    />
    <jp-chart
      id="testing-bars"
      label="Quarterly totals"
      [labels]="['Q1']"
      [series]="[{ id: 'total', label: 'Total', values: [16] }]"
    />
    <jp-doughnut-chart
      id="testing-doughnut"
      label="Categories"
      [segments]="[{ id: 'a', label: 'Category A', value: 5 }]"
    />
    <jp-scatter-chart
      id="testing-scatter"
      label="Measurements"
      xAxisLabel="Time"
      yAxisLabel="Distance"
      [series]="[{ id: 'sample', label: 'Sample', points: [{ x: 2, y: 8 }] }]"
    />
  `,
})
class ExpansionHarnessFixture {
  readonly lastAction = signal('');
  readonly amount = new FormControl<string | null>(null);
  readonly color = new FormControl<string | null>('#112233');
  readonly code = new FormControl('', { nonNullable: true });
  readonly completedCode = signal('');
  readonly rating = new FormControl<number | null>(null);
  readonly target = signal('missing-target');
  readonly calloutOpen = signal(false);
  readonly activeStep = signal<string | null>(null);
  readonly tourOutcome = signal('');
}

function expectEqual(actual: unknown, expected: unknown, check: string): void {
  if (JSON.stringify(actual) === JSON.stringify(expected)) return;
  throw new Error(
    check +
      ': expected ' +
      JSON.stringify(expected) +
      ', got ' +
      JSON.stringify(actual),
  );
}

async function expectEventually<T>(
  read: () => Promise<T>,
  expected: T,
  check: string,
): Promise<void> {
  const deadline = performance.now() + 2_000;
  let actual = await read();
  while (actual !== expected && performance.now() < deadline) {
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => resolve()),
    );
    actual = await read();
  }
  expectEqual(actual, expected, check);
}

async function checkCoreHarnesses(): Promise<void> {
  const fixture = TestBed.createComponent(CoreHarnessFixture);
  const host = fixture.componentInstance;
  try {
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const save = await loader.getHarness(
      JpButtonHarness.with({ selector: '#save' }),
    );
    expectEqual(await save.getText(), 'Save', 'button content');
    await save.click();
    expectEqual(host.lastAction(), 'save', 'button click');
    const edit = await loader.getHarness(JpIconButtonHarness);
    expectEqual(await edit.getLabel(), 'Edit details', 'icon button name');
    await edit.click();
    expectEqual(host.lastAction(), 'edit', 'icon button click');

    const input = await loader.getHarness(JpInputHarness);
    await input.setValue('Ada');
    expectEqual(await input.getValue(), 'Ada', 'text input value');
    expectEqual(host.name.value, 'Ada', 'text input form value');
    const textarea = await loader.getHarness(JpTextareaHarness);
    await textarea.setValue('First line\nSecond line');
    expectEqual(
      host.notes.value,
      'First line\nSecond line',
      'textarea form value',
    );

    const select = await loader.getHarness(JpSelectHarness);
    await select.open();
    expectEqual(
      await select.getOptions(),
      ['Analyst', 'Builder'],
      'select options',
    );
    await select.selectOption('Builder');
    expectEqual(await select.getValue(), 'b', 'select value');
    expectEqual(host.role.value, 'b', 'select form value');
    const checkbox = await loader.getHarness(JpCheckboxHarness);
    await checkbox.setChecked(true);
    expectEqual(await checkbox.isChecked(), true, 'checkbox state');
    expectEqual(host.selected.value, true, 'checkbox form value');
    const toggle = await loader.getHarness(JpSwitchHarness);
    await toggle.setChecked(true);
    expectEqual(await toggle.isChecked(), true, 'switch state');
    expectEqual(host.enabled.value, true, 'switch form value');
    const radio = await loader.getHarness(JpRadioGroupHarness);
    await radio.selectOption('b');
    expectEqual(await radio.getValue(), 'b', 'radio group value');
    expectEqual(host.radio.value, 'b', 'radio group form value');

    const combobox = await loader.getHarness(JpComboboxHarness);
    await combobox.setValue('Build');
    expectEqual(
      await combobox.getOptions(),
      ['Builder'],
      'combobox filtered options',
    );
    await combobox.selectOption('Builder');
    expectEqual(host.search.value, 'b', 'combobox value');
    const menu = await loader.getHarness(JpDropdownMenuHarness);
    await menu.open();
    expectEqual(await menu.getItems(), ['Archive'], 'menu items');
    await menu.selectItem('Archive');
    expectEqual(await menu.isOpen(), false, 'menu closes after selection');
    expectEqual(host.lastAction(), 'archive', 'menu action');

    const dialog = await loader.getHarness(JpDialogHarness);
    host.dialogOpen.set(true);
    fixture.detectChanges();
    expectEqual(await dialog.getTitle(), 'Details', 'dialog name');
    await dialog.dismiss();
    expectEqual(await dialog.isOpen(), false, 'dialog dismissal');
    const tabs = await loader.getHarness(JpTabsHarness);
    await tabs.selectTab('Builder');
    expectEqual(await tabs.getActiveTab(), 'Builder', 'active tab');
    expectEqual(host.tab(), 'b', 'tab model value');
    const table = await loader.getHarness(JpTableHarness);
    expectEqual(await table.getColumnHeadings(), ['Member'], 'table headings');
    expectEqual(await table.getRows(), [['Ada'], ['Grace']], 'table rows');
    await table.sortBy('Member');
    expectEqual(
      host.sort(),
      { key: 'member', direction: 'asc' },
      'table sort event',
    );

    const date = await loader.getHarness(
      JpDatePickerHarness.with({ selector: '[data-harness-date]' }),
    );
    await date.pressKey(TestKey.DOWN_ARROW);
    expectEqual(await date.isOpen(), true, 'keyboard opens calendar');
    await date.selectVisibleDate('2026-10-11');
    expectEqual(host.date.value, '2026-10-11', 'date selection');
    const range = await loader.getHarness(JpDateRangePickerHarness);
    const end = await range.getEnd();
    await end.selectVisibleDate('2026-10-16');
    expectEqual(
      host.range.value,
      ['2026-10-10', '2026-10-16'],
      'date range selection',
    );
  } finally {
    fixture.destroy();
    TestBed.resetTestingModule();
  }
}

async function checkExpansionHarnesses(): Promise<void> {
  const fixture = TestBed.createComponent(ExpansionHarnessFixture);
  const host = fixture.componentInstance;
  try {
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const toolbar = await loader.getHarness(JpToolbarHarness);
    expectEqual(await toolbar.getLabel(), 'Member actions', 'toolbar name');
    await expectEventually(
      () => toolbar.hasMoreActions(),
      true,
      'toolbar overflow',
    );
    expectEqual(
      await toolbar.getActionPressed('star'),
      true,
      'toolbar pressed state',
    );
    await toolbar.selectAction('star');
    expectEqual(host.lastAction(), 'star', 'overflow toolbar action');

    const amount = await loader.getHarness(JpFormattedNumberFieldHarness);
    await amount.setValue('12,5');
    await amount.blur();
    expectEqual(await amount.getValue(), '12,5', 'localized number text');
    expectEqual(host.amount.value, '12.5', 'canonical number form value');
    await amount.setValue('x');
    await amount.blur();
    expectEqual(await amount.isInvalid(), true, 'formatted number validation');

    const color = await loader.getHarness(JpColorPickerHarness);
    await color.setHex('#abcdef');
    expectEqual(await color.getValue(), '#112233', 'unapplied color');
    await color.cancel();
    expectEqual(host.color.value, '#112233', 'color after cancel');
    await color.selectPreset('Red');
    await color.setChannel('Hue', 120);
    await color.apply();
    expectEqual(host.color.value, '#00FF00', 'applied color');
    expectEqual(await color.getValue(), '#00FF00', 'color display value');

    const code = await loader.getHarness(JpVerificationCodeInputHarness);
    await code.setValue('123-456');
    expectEqual(await code.getValue(), '123456', 'verification code text');
    expectEqual(
      host.completedCode(),
      '123456',
      'verification completion event',
    );

    const rating = await loader.getHarness(JpRatingHarness);
    expectEqual(await rating.getMaximum(), 7, 'rating scale');
    await rating.selectRating(6);
    expectEqual(await rating.getValue(), 6, 'selected rating');
    expectEqual(host.rating.value, 6, 'rating form value');
    await rating.clear();
    expectEqual(await rating.getValue(), null, 'clear rating');
    const display = await loader.getHarness(JpRatingDisplayHarness);
    expectEqual(
      await display.getLabel(),
      'Quality, 3.5 out of 5 stars',
      'static rating name',
    );

    const callout = await loader.getHarness(
      JpTeachingCalloutHarness.with({ selector: '#example-callout' }),
    );
    host.calloutOpen.set(true);
    fixture.detectChanges();
    expectEqual(await callout.getTitle(), 'Account details', 'callout title');
    expectEqual(await callout.isModal(), true, 'callout fallback modal');
    await callout.dismiss();
    expectEqual(await callout.isOpen(), false, 'callout dismissal');
    host.target.set('first-target');
    host.calloutOpen.set(true);
    fixture.detectChanges();
    await expectEventually(
      () => callout.isOpen(),
      true,
      'anchored callout opens',
    );
    expectEqual(await callout.isModal(), false, 'anchored callout is nonmodal');
    await callout.dismiss();

    const tour = await loader.getHarness(JpOnboardingTourHarness);
    host.activeStep.set('first');
    fixture.detectChanges();
    await expectEventually(
      () => tour.getTitle(),
      'First step',
      'tour first step',
    );
    await tour.next();
    await expectEventually(
      () => tour.getTitle(),
      'Second step',
      'tour next step',
    );
    await tour.previous();
    await expectEventually(
      () => tour.getTitle(),
      'First step',
      'tour previous step',
    );
    await tour.next();
    await expectEventually(
      () => tour.getTitle(),
      'Second step',
      'tour final step',
    );
    await tour.finish();
    expectEqual(host.tourOutcome(), 'finished:second', 'tour finish outcome');
    expectEqual(await tour.isOpen(), false, 'finished tour closes');
    host.activeStep.set('first');
    fixture.detectChanges();
    await expectEventually(() => tour.isOpen(), true, 'reopened tour');
    await tour.skip();
    expectEqual(host.tourOutcome(), 'skipped:first', 'tour skip outcome');

    for (const [selector, caption, rows] of [
      ['jp-chart', 'Quarterly totals', [['Q1', '16']]],
      ['jp-doughnut-chart', 'Categories', [['Category A', '5']]],
      ['jp-scatter-chart', 'Measurements', [['Sample', '2', '8']]],
    ] as const) {
      const chart = await loader.getHarness(JpChartHarness.with({ selector }));
      expectEqual(
        await chart.hasData(),
        true,
        'chart has data for ' + selector,
      );
      await chart.openData();
      expectEqual(
        await chart.isDataOpen(),
        true,
        'chart table opens for ' + selector,
      );
      expectEqual(
        await chart.getCaption(),
        caption,
        'chart caption for ' + selector,
      );
      expectEqual(await chart.getRows(), rows, 'chart rows for ' + selector);
    }
  } finally {
    fixture.destroy();
    TestBed.resetTestingModule();
  }
}

async function checkHarnesses(): Promise<void> {
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting(), {
    errorOnUnknownElements: true,
    errorOnUnknownProperties: true,
  });
  const result = document.querySelector<HTMLElement>('smoke-root');
  if (!result) throw new Error('Harness result element is missing');
  try {
    await checkCoreHarnesses();
    await checkExpansionHarnesses();
    result.dataset['harnessStatus'] = 'passed';
    result.textContent = 'Core and expansion harnesses passed.';
  } catch (error) {
    result.dataset['harnessStatus'] = 'failed';
    result.textContent = error instanceof Error ? error.message : String(error);
  } finally {
    TestBed.resetTestEnvironment();
  }
}

void checkHarnesses();
