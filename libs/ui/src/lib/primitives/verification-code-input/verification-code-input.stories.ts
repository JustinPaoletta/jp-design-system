import { signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { expect, userEvent, waitFor } from 'storybook/test';
import { JpButton } from '../button/button';
import { JpVerificationCodeInput } from './verification-code-input';

const meta: Meta<JpVerificationCodeInput> = {
  title: 'Primitives/Controls/Verification Code Input',
  component: JpVerificationCodeInput,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, JpButton] })],
  parameters: { layout: 'padded' },
  args: {
    label: 'Verification code',
    hint: 'Enter the six-digit code from the message.',
    error: '',
    length: 6,
    required: true,
    disabled: false,
  },
  render: (args) => ({
    props: args,
    template: `
      <jp-verification-code-input
        [label]="label"
        [hint]="hint"
        [error]="error"
        [length]="length"
        [required]="required"
        [disabled]="disabled"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<JpVerificationCodeInput>;

export const Default: Story = {};

export const FourDigits: Story = {
  args: { length: 4, hint: 'Enter the four-digit code from the message.' },
};

export const Invalid: Story = {
  args: { error: 'Enter all six digits.' },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Editing: Story = {
  render: (args) => {
    const code = new FormControl('');
    const completions = signal(0);
    return {
      props: {
        ...args,
        code,
        completions,
        complete: (value: string) => {
          if (value === code.value) completions.update((count) => count + 1);
        },
      },
      template: `
      <jp-verification-code-input
        [label]="label"
        [hint]="hint"
        [length]="length"
        [required]="required"
        [formControl]="code"
        [error]="code.touched && code.invalid ? 'Enter all six digits.' : ''"
        (completed)="complete($event)"
      />
      <jp-button type="button" variant="secondary" (click)="code.reset()">
        Clear code
      </jp-button>
      <p role="status" [attr.data-completions]="completions()">
        {{ code.valid && completions() ? 'Ready to verify.' : '' }}
      </p>
    `,
    };
  },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', {
      name: 'Verification code',
    }) as HTMLInputElement;
    const status = canvas.getByRole('status');
    await expect(canvas.getAllByRole('textbox')).toHaveLength(1);
    await expect(input).toHaveAttribute('autocomplete', 'one-time-code');
    await userEvent.type(input, '01234');
    await expect(status).toHaveAttribute('data-completions', '0');

    await userEvent.tab();
    await expect(
      canvas.getByRole('button', { name: 'Clear code' }),
    ).toHaveFocus();
    await expect(input).toHaveAccessibleDescription('Enter all six digits.');
    await userEvent.click(input);
    input.select();
    await userEvent.paste('00-12 34');
    await expect(input).toHaveValue('001234');
    await expect(input).toHaveFocus();
    await expect(status).toHaveAttribute('data-completions', '1');
    await expect(status).toHaveTextContent('Ready to verify.');

    input.setRangeText('9-8', 2, 4, 'end');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await expect(input).toHaveValue('009834');
    await expect(input.selectionStart).toBe(4);
    await waitFor(() =>
      expect(status).toHaveAttribute('data-completions', '2'),
    );

    const end = input.value.length;
    input.setRangeText('7', end, end, 'end');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await expect(input).toHaveValue('0098347');
    await waitFor(() =>
      expect(input).toHaveAccessibleDescription('Enter all six digits.'),
    );
    await expect(status).toHaveAttribute('data-completions', '2');

    await userEvent.click(canvas.getByRole('button', { name: 'Clear code' }));
    await waitFor(() => expect(input).toHaveValue(''));
    await expect(status).toHaveAttribute('data-completions', '2');
  },
};
