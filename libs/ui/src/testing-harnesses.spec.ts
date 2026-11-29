import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  JpButtonHarness,
  JpDialogHarness,
  JpDropdownMenuHarness,
  JpInputHarness,
  JpTableHarness,
  JpTabsHarness,
  JpTeachingCalloutHarness,
} from '../testing';
import { JpButton } from './lib/primitives/button/button';
import { JpDialog } from './lib/primitives/dialog/dialog';
import {
  JpDropdownMenu,
  JpDropdownTrigger,
} from './lib/primitives/dropdown-menu/dropdown-menu';
import { JpInput } from './lib/primitives/input/input';
import { JpTable, JpTableCellDef } from './lib/primitives/table/table';
import { JpTabPanel, JpTabs } from './lib/primitives/tabs/tabs';
import { JpTeachingCallout } from './lib/primitives/teaching-callout/teaching-callout';

@Component({
  imports: [JpButton, JpInput, ReactiveFormsModule],
  template: `
    <jp-input data-field="editable" label="Name" [formControl]="editable" />
    <jp-input
      data-field="locked"
      label="Locked"
      readonly
      [formControl]="locked"
    />
    <jp-input data-field="warning" error="Required" />
    <fieldset disabled>
      <jp-input data-field="group" label="Group" [formControl]="group" />
      <jp-button (click)="clicks.update(increment)">Save</jp-button>
    </fieldset>
  `,
})
class TextInputsFixture {
  readonly editable = new FormControl('Initial', { nonNullable: true });
  readonly locked = new FormControl('Read only', { nonNullable: true });
  readonly group = new FormControl('Disabled group', { nonNullable: true });
  readonly clicks = signal(0);
  readonly increment = (value: number) => value + 1;
}

@Component({
  imports: [JpTable, JpTableCellDef],
  template: `
    <jp-table
      [columns]="[{ key: 'name', header: 'Name' }]"
      [rows]="[{ name: 'Outer' }]"
    >
      <ng-template jpTableCell="name" let-name>
        {{ name }}
        <table>
          <thead>
            <tr>
              <th>Nested heading</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Nested cell</td>
            </tr>
          </tbody>
        </table>
      </ng-template>
    </jp-table>
  `,
})
class ProjectedTableFixture {}

@Component({
  imports: [JpDialog, JpTeachingCallout],
  template: `
    <jp-dialog data-fixture="outer" title="Outer dialog" [(open)]="outer">
      <jp-dialog data-fixture="inner" title="Inner dialog" [(open)]="inner" />
    </jp-dialog>
    <jp-teaching-callout targetId="unused" title="Closed tip">
      <jp-dialog title="Projected dialog" [open]="true" />
    </jp-teaching-callout>
  `,
})
class ProjectedDialogsFixture {
  readonly outer = signal(false);
  readonly inner = signal(true);
}

@Component({
  imports: [JpTabs, JpTabPanel],
  template: `
    <jp-tabs data-fixture="outer" [tabs]="outerTabs">
      <ng-template jpTabPanel="overview">
        <jp-tabs data-fixture="inner" [tabs]="innerTabs" />
      </ng-template>
    </jp-tabs>
  `,
})
class NestedTabsFixture {
  readonly outerTabs = [{ value: 'overview', label: 'Overview' }];
  readonly innerTabs = [
    { value: 'first', label: 'First' },
    { value: 'second', label: 'Second' },
  ];
}

@Component({
  imports: [JpButton, JpDropdownMenu, JpDropdownTrigger],
  template: `
    <jp-dropdown-menu data-fixture="wrapped" [(open)]="wrappedOpen">
      <jp-button
        jpDropdownTrigger
        [disabled]="disabled()"
        [loading]="loading()"
      >
        Actions
      </jp-button>
    </jp-dropdown-menu>
    <jp-dropdown-menu data-fixture="native" [(open)]="nativeOpen">
      <button jpDropdownTrigger type="button">Actions</button>
    </jp-dropdown-menu>
  `,
})
class DropdownTriggersFixture {
  readonly disabled = signal(true);
  readonly loading = signal(false);
  readonly wrappedOpen = signal(false);
  readonly nativeOpen = signal(false);
}

describe('testing entry point', () => {
  it('activates a wrapped dropdown trigger only when its button is available', async () => {
    const fixture = TestBed.createComponent(DropdownTriggersFixture);
    const { disabled, loading, wrappedOpen } = fixture.componentInstance;
    const menu = await TestbedHarnessEnvironment.loader(fixture).getHarness(
      JpDropdownMenuHarness.with({ selector: '[data-fixture="wrapped"]' }),
    );

    await menu.open();
    expect(wrappedOpen()).toBe(false);
    expect(await menu.isOpen()).toBe(false);

    disabled.set(false);
    loading.set(true);
    await menu.open();
    expect(wrappedOpen()).toBe(false);
    expect(await menu.isOpen()).toBe(false);

    loading.set(false);
    await menu.open();
    expect(wrappedOpen()).toBe(true);
    expect(await menu.isOpen()).toBe(true);
  });

  it('continues to activate native dropdown triggers', async () => {
    const fixture = TestBed.createComponent(DropdownTriggersFixture);
    const menu = await TestbedHarnessEnvironment.loader(fixture).getHarness(
      JpDropdownMenuHarness.with({ selector: '[data-fixture="native"]' }),
    );

    await menu.open();
    expect(fixture.componentInstance.nativeOpen()).toBe(true);
    expect(await menu.isOpen()).toBe(true);
  });

  it('edits a matched text field and preserves locked or disabled controls', async () => {
    const fixture = TestBed.createComponent(TextInputsFixture);
    const controls = fixture.componentInstance;
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const field = await loader.getHarness(
      JpInputHarness.with({ selector: '[data-field="editable"]' }),
    );
    const locked = await loader.getHarness(
      JpInputHarness.with({ selector: '[data-field="locked"]' }),
    );
    const warning = await loader.getHarness(
      JpInputHarness.with({ selector: '[data-field="warning"]' }),
    );

    await field.setValue('Edited');
    expect(controls.editable.value).toBe('Edited');
    expect(await field.getValue()).toBe('Edited');
    expect(await locked.isReadOnly()).toBe(true);
    await locked.setValue('Attempt');
    expect(await locked.getValue()).toBe('Read only');
    expect(controls.locked.value).toBe('Read only');

    controls.editable.disable();
    fixture.detectChanges();
    expect(await field.isDisabled()).toBe(true);
    await field.setValue('Attempt');
    expect(await field.getValue()).toBe('Edited');
    expect(controls.editable.value).toBe('Edited');
    expect(await warning.isInvalid()).toBe(true);
    expect(await warning.getError()).toBe('Required');
    expect(await field.getError()).toBeNull();
  });

  it('reads projected cells without counting nested table rows and headings', async () => {
    const fixture = TestBed.createComponent(ProjectedTableFixture);
    fixture.detectChanges();
    const table =
      await TestbedHarnessEnvironment.loader(fixture).getHarness(
        JpTableHarness,
      );

    expect(await table.getColumnHeadings()).toEqual(['Name']);
    const rows = await table.getRows();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toHaveLength(1);
    expect(rows[0][0]).toContain('Outer');
  });

  it('does not edit or activate controls disabled by an enclosing fieldset', async () => {
    const fixture = TestBed.createComponent(TextInputsFixture);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const field = await loader.getHarness(
      JpInputHarness.with({ selector: '[data-field="group"]' }),
    );
    const button = await loader.getHarness(JpButtonHarness);

    await field.setValue('Attempt');
    expect(fixture.componentInstance.group.value).toBe('Disabled group');
    expect(await field.isDisabled()).toBe(true);
    await button.click();
    expect(fixture.componentInstance.clicks()).toBe(0);
    expect(await button.isDisabled()).toBe(true);
  });

  it('does not match a projected open dialog when its parent is closed', async () => {
    const fixture = TestBed.createComponent(ProjectedDialogsFixture);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const outer = await loader.getHarness(
      JpDialogHarness.with({ selector: '[data-fixture="outer"]' }),
    );
    const inner = await loader.getHarness(
      JpDialogHarness.with({ selector: '[data-fixture="inner"]' }),
    );

    expect(await inner.isOpen()).toBe(true);
    expect(await inner.getTitle()).toBe('Inner dialog');
    expect(await outer.isOpen()).toBe(false);
    expect(await outer.getTitle()).toBeNull();
    await expect(outer.dismiss()).rejects.toThrow();
    expect(fixture.componentInstance.inner()).toBe(true);

    fixture.componentInstance.outer.set(true);
    fixture.detectChanges();
    expect(await outer.getTitle()).toBe('Outer dialog');
    await outer.dismiss();
    expect(fixture.componentInstance.outer()).toBe(false);
    expect(fixture.componentInstance.inner()).toBe(true);
  });

  it('does not report a projected dialog as an open teaching callout', async () => {
    const fixture = TestBed.createComponent(ProjectedDialogsFixture);
    fixture.detectChanges();
    const callout = await TestbedHarnessEnvironment.loader(fixture).getHarness(
      JpTeachingCalloutHarness,
    );

    expect(await callout.isOpen()).toBe(false);
    expect(await callout.isModal()).toBe(false);
    expect(await callout.getTitle()).toBeNull();
    await expect(callout.dismiss()).rejects.toThrow();
  });

  it('limits tab listing and selection to its own tab list', async () => {
    const fixture = TestBed.createComponent(NestedTabsFixture);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const outer = await loader.getHarness(
      JpTabsHarness.with({ selector: '[data-fixture="outer"]' }),
    );
    const inner = await loader.getHarness(
      JpTabsHarness.with({ selector: '[data-fixture="inner"]' }),
    );

    expect(await outer.getTabs()).toEqual(['Overview']);
    await expect(outer.selectTab('Second')).rejects.toThrow('No tab matches');
    expect(await inner.getActiveTab()).toBe('First');
    await inner.selectTab('Second');
    expect(await inner.getActiveTab()).toBe('Second');
    expect(await outer.getActiveTab()).toBe('Overview');
  });
});
