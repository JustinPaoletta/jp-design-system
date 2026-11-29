import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { JpVerificationCodeInput } from '@jp-design-system/ui';

@Component({
  selector: 'jp-ssr-verification-code',
  imports: [JpVerificationCodeInput, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      dir="rtl"
      ngNativeValidate
      [attr.data-code]="code.value"
      [attr.data-completions]="completions()"
      [attr.data-completed-code]="completedCode()"
      [attr.data-touched]="code.touched"
    >
      <button type="button" (click)="code.reset('')">Clear test code</button>
      <jp-verification-code-input
        label="Test verification code"
        hint="Enter six digits."
        name="testCode"
        required
        [formControl]="code"
        [error]="code.touched && code.invalid ? 'Enter all six digits.' : ''"
        (completed)="recordCompletion($event)"
      />
      <jp-verification-code-input label="Test backup code" readonly />
      <button type="reset">Reset test form</button>
    </form>
  `,
})
export class Fixture {
  readonly code = new FormControl('000123', { nonNullable: true });
  readonly completions = signal(0);
  readonly completedCode = signal('');

  recordCompletion(code: string): void {
    this.completedCode.set(code);
    this.completions.update((count) => count + 1);
  }
}
