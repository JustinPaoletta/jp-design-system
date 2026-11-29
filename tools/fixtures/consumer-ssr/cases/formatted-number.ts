import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { JpFormattedNumberField } from '@jp-design-system/ui';

@Component({
  selector: 'jp-ssr-formatted-number',
  imports: [ReactiveFormsModule, JpFormattedNumberField],
  template: `
    <form [formGroup]="form" ngNativeValidate>
      <jp-formatted-number-field
        label="Invoice total"
        hint="Enter the exact amount."
        locale="de-DE"
        format="currency"
        currency="EUR"
        name="invoice"
        formControlName="invoice"
      />
      <jp-formatted-number-field
        ariaLabel="Commission rate"
        locale="ar-EG"
        format="percent"
        dir="rtl"
        name="commission"
        formControlName="commission"
      />
      <button type="reset">Reset invoice</button>
    </form>
  `,
})
export class Fixture {
  readonly form = new FormGroup({
    invoice: new FormControl<string | null>(
      '9007199254740993.1234567890123456789',
      {
        nonNullable: true,
      },
    ),
    commission: new FormControl<string | null>('-0.125', { nonNullable: true }),
  });
}
