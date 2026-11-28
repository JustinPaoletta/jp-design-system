import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { moduleMetadata } from '@storybook/angular';
import type { Meta, StoryObj } from '@storybook/angular';
import { expect, userEvent, within } from 'storybook/test';
import { JpFormattedNumberField } from './formatted-number-field';

const meta: Meta<JpFormattedNumberField> = {
  title: 'Primitives/Controls/Formatted Number Field',
  component: JpFormattedNumberField,
  decorators: [moduleMetadata({ imports: [FormsModule, ReactiveFormsModule] })],
  args: { label: 'Amount', locale: 'en-US' },
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<JpFormattedNumberField>;

export const Decimal: Story = {
  render: () => ({
    template: `
      <jp-formatted-number-field
        label="Exact amount"
        locale="hi-IN"
        [ngModel]="'9007199254740993.1234567890123456789'"
      />
    `,
  }),
};

export const Currency: Story = {
  render: () => ({
    template: `
      <jp-formatted-number-field
        label="List price"
        format="currency"
        currency="JPY"
        locale="ja-JP"
        [ngModel]="'12500'"
      />
    `,
  }),
};

export const Percent: Story = {
  render: () => ({
    template: `
      <jp-formatted-number-field
        label="Commission"
        format="percent"
        locale="ar-EG"
        dir="rtl"
        [ngModel]="'0.125'"
      />
    `,
  }),
};

export const ReadOnly: Story = {
  render: () => ({
    template: `
      <jp-formatted-number-field
        label="Subtotal"
        format="currency"
        currency="EUR"
        locale="fr-FR"
        [ngModel]="'1234.5'"
        readonly
      />
    `,
  }),
};

export const EditAndReset: Story = {
  render: () => ({
    props: {
      form: new FormGroup({
        amount: new FormControl<string | null>('1234.5', { nonNullable: true }),
      }),
    },
    template: `
      <form [formGroup]="form" ngNativeValidate>
        <jp-formatted-number-field
          label="Invoice amount"
          hint="Enter up to three decimal places."
          name="amount"
          formControlName="amount"
          format="currency"
          currency="EUR"
          locale="de-DE"
          [maximumFractionDigits]="3"
        />
        <button type="reset">Reset amount</button>
      </form>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('textbox', {
      name: 'Invoice amount',
    }) as HTMLInputElement;
    const form = field.form as HTMLFormElement;
    await expect(field).toHaveValue('1.234,50\u00a0€');
    await expect(new FormData(form).getAll('amount')).toEqual(['1234.5']);
    await userEvent.click(field);
    await expect(field).toHaveValue('1234,50');
    await userEvent.clear(field);
    await userEvent.type(field, '1,');
    await expect(new FormData(form).has('amount')).toBe(false);
    await userEvent.tab();
    await expect(field).toHaveValue('1,');
    await expect(canvas.getByRole('alert')).toHaveTextContent(
      'Use the required format.',
    );
    await userEvent.click(field);
    await userEvent.keyboard('{End}25');
    await userEvent.tab();
    await expect(field).toHaveValue('1,25\u00a0€');
    await expect(new FormData(form).getAll('amount')).toEqual(['1.25']);
    await userEvent.click(canvas.getByRole('button', { name: 'Reset amount' }));
    await expect(field).toHaveValue('1.234,50\u00a0€');
  },
};
