import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { JpInputHarness, JpTableHarness } from '../testing';
import { JpInput } from './lib/primitives/input/input';
import { JpTable, JpTableCellDef } from './lib/primitives/table/table';

@Component({
  imports: [JpInput, ReactiveFormsModule],
  template: `
    <jp-input data-field="editable" label="Name" [formControl]="editable" />
    <jp-input
      data-field="locked"
      label="Locked"
      readonly
      [formControl]="locked"
    />
    <jp-input data-field="warning" error="Required" />
  `,
})
class TextInputsFixture {
  readonly editable = new FormControl('Initial', { nonNullable: true });
  readonly locked = new FormControl('Read only', { nonNullable: true });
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

describe('testing entry point', () => {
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
});
