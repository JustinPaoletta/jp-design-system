import { moduleMetadata } from '@storybook/angular';
import { FormsModule } from '@angular/forms';
import type { Meta, StoryObj } from '@storybook/angular';
import { expect, userEvent, within } from 'storybook/test';
import { JpNumberStepper } from './number-stepper';
const meta: Meta<JpNumberStepper> = {
  title: 'Primitives/Controls/Number Stepper',
  decorators: [moduleMetadata({ imports: [FormsModule] })],
  component: JpNumberStepper,
  render: (args) => ({
    props: args,
    template: `<jp-number-stepper [label]="label" [min]="min" [max]="max" [step]="step" [hint]="hint" [error]="error" [disabled]="disabled" [readonly]="readonly" [ngModel]="3" />`,
  }),
  parameters: { layout: 'padded' },
  args: {
    label: 'Educators',
    min: 1,
    max: 5,
    step: 1,
    hint: 'Choose one to five exhibits to feature in your visit plan.',
  },
};
export default meta;
type Story = StoryObj<JpNumberStepper>;
export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
export const Readonly: Story = { args: { readonly: true } };
export const Invalid: Story = {
  args: { error: 'Choose a valid group size.' },
};
export const Increment: Story = {
  render: (args) => ({
    props: args,
    template: `<jp-number-stepper [label]="label" [min]="min" [max]="max" [step]="step" [hint]="hint" [error]="error" [disabled]="disabled" [readonly]="readonly" [ngModel]="null" />`,
  }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(
      c.getByRole('button', { name: 'Increase Educators' }),
    );
    await expect(c.getByRole('spinbutton', { name: 'Educators' })).toHaveValue(
      1,
    );
    await userEvent.click(
      c.getByRole('button', { name: 'Increase Educators' }),
    );
    await expect(c.getByRole('spinbutton', { name: 'Educators' })).toHaveValue(
      2,
    );
    await userEvent.click(
      c.getByRole('button', { name: 'Decrease Educators' }),
    );
    await expect(c.getByRole('spinbutton', { name: 'Educators' })).toHaveValue(
      1,
    );
  },
};
