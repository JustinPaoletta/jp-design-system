import {
  ChangeDetectionStrategy,
  Component,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { JpVerificationCodeInput } from './verification-code-input';

@Component({
  imports: [JpVerificationCodeInput, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form>
      <jp-verification-code-input
        label="Verification code"
        hint="Enter the code from the message."
        name="code"
        [formControl]="code"
        [length]="length()"
        [required]="required()"
        [readonly]="readonly()"
        (completed)="completions.push($event)"
      />
      <jp-verification-code-input ariaLabel="Backup code" />
    </form>
  `,
})
class VerificationForm {
  readonly code = new FormControl<string | null>('');
  readonly length = signal(6);
  readonly required = signal(false);
  readonly readonly = signal(false);
  readonly completions: string[] = [];
}

@Component({
  imports: [JpVerificationCodeInput, ReactiveFormsModule],
  template: `
    <form>
      <jp-verification-code-input
        label="Plain code"
        name="code"
        (completed)="completions.push($event)"
      />
    </form>
    <form>
      <jp-verification-code-input
        label="Standalone code"
        name="code"
        [formControl]="code"
        (completed)="completions.push($event)"
      />
    </form>
  `,
})
class NativeResetForms {
  readonly code = new FormControl('000111', { nonNullable: true });
  readonly completions: string[] = [];
}

@Component({
  imports: [JpVerificationCodeInput, ReactiveFormsModule],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <form>
      <jp-verification-code-input
        label="Plain code"
        name="code"
        (completed)="completions.push($event)"
      />
      <jp-verification-code-input
        label="Standalone code"
        name="standalone"
        [formControl]="code"
      />
    </form>
  `,
})
class ShadowResetForm extends NativeResetForms {}

function mountForm() {
  const fixture = TestBed.createComponent(VerificationForm);
  fixture.detectChanges();
  const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
  const [input, backup] = form.querySelectorAll('input');
  return { fixture, form, input, backup, host: fixture.componentInstance };
}

function edit(input: HTMLInputElement, raw: string, caret = raw.length): void {
  input.value = raw;
  input.setSelectionRange(caret, caret);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('JpVerificationCodeInput', () => {
  it('uses distinct native input IDs, stable form attributes and one control per instance', () => {
    const { form, input, backup } = mountForm();

    expect(form.querySelectorAll('input')).toHaveLength(2);
    expect(form.querySelector('label')?.control).toBe(input);
    expect(input.id).toMatch(/^jp-verification-code-input-/);
    expect(backup.id).not.toBe(input.id);
    expect(input.type).toBe('text');
    expect(input.name).toBe('code');
    expect(input.inputMode).toBe('numeric');
    expect(input.autocomplete).toBe('one-time-code');
    expect(input.dir).toBe('ltr');
    expect(input.pattern).toBe('[0-9]{6}');
    expect(input.hasAttribute('maxlength')).toBe(false);
    expect(input.getAttribute('aria-describedby')).toBe(`${input.id}-hint`);
    expect(backup.getAttribute('aria-label')).toBe('Backup code');
  });

  it('uses a supplied ID on the native input and keeps the external description with its error', () => {
    const fixture = TestBed.createComponent(JpVerificationCodeInput);
    fixture.componentRef.setInput('id', 'check-code');
    fixture.componentRef.setInput('hint', 'Enter all six digits.');
    fixture.componentRef.setInput('ariaDescribedBy', 'instructions extra');
    fixture.componentRef.setInput('label', 'Verification code');
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input');
    expect(fixture.nativeElement.id).toBe('');
    expect(input.id).toBe('check-code');
    expect(input.getAttribute('aria-describedby')).toBe(
      'check-code-hint instructions extra',
    );
    fixture.componentRef.setInput('error', 'Enter a complete code.');
    fixture.detectChanges();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(
      'check-code-error instructions extra',
    );
    expect(
      fixture.nativeElement.querySelector('[role="alert"]').textContent,
    ).toBe('Enter a complete code.');
    expect(fixture.nativeElement.querySelector('#check-code-hint')).toBeNull();

    fixture.componentRef.setInput('error', '');
    fixture.componentRef.setInput('invalid', true);
    fixture.detectChanges();
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('normalizes paste and mid-value edits while keeping the caret and string form value', () => {
    const { fixture, form, input, host } = mountForm();
    edit(input, '00-12 34');
    fixture.detectChanges();
    expect(input.value).toBe('001234');
    expect(host.code.value).toBe('001234');
    expect(new FormData(form).getAll('code')).toEqual(['001234']);
    expect(input.selectionStart).toBe(6);
    expect(host.completions).toEqual(['001234']);

    edit(input, '009-834', 5);
    fixture.detectChanges();
    expect(input.value).toBe('009834');
    expect(input.selectionStart).toBe(4);
    expect(input.selectionEnd).toBe(4);
    expect(host.completions).toEqual(['001234', '009834']);

    edit(input, '009x834', 4);
    fixture.detectChanges();
    input.dispatchEvent(new Event('change'));
    expect(input.value).toBe('009834');
    expect(input.selectionStart).toBe(3);
    expect(host.completions).toEqual(['001234', '009834']);

    edit(input, 'Your code is 246801');
    expect(input.value).toBe('009834');
    expect(host.code.value).toBe('009834');
    expect(host.completions).toEqual(['001234', '009834']);
  });

  it('validates short and oversized edits without truncating or emitting completion', () => {
    const { input, host, form } = mountForm();
    edit(input, '01234');
    expect(host.code.errors).toEqual({
      verificationCodeLength: { requiredLength: 6, actualLength: 5 },
    });
    expect(input.validity.patternMismatch).toBe(true);
    edit(input, '01-234 567');
    expect(input.value).toBe('01234567');
    expect(new FormData(form).get('code')).toBe('01234567');
    expect(host.code.errors).toEqual({
      verificationCodeLength: { requiredLength: 6, actualLength: 8 },
    });
    expect(input.validity.patternMismatch).toBe(true);
    expect(host.completions).toEqual([]);

    edit(input, '012345');
    expect(host.code.valid).toBe(true);
    expect(input.checkValidity()).toBe(true);
    expect(host.completions).toEqual(['012345']);
  });

  it('validates the actual model without changing it or completing on writes and resets', () => {
    const { fixture, input, host } = mountForm();
    host.code.setValue('000123');
    fixture.detectChanges();
    expect(input.value).toBe('000123');
    expect(host.code.valid).toBe(true);
    host.code.setValue('00-123');
    fixture.detectChanges();
    expect(input.value).toBe('00-123');
    expect(host.code.errors).toEqual({ verificationCodeFormat: true });
    host.code.reset();
    fixture.detectChanges();
    expect(input.value).toBe('');
    expect(host.code.valid).toBe(true);
    expect(host.completions).toEqual([]);
  });

  it('keeps plain and standalone fields synchronized with native form resets', async () => {
    const fixture = TestBed.createComponent(NativeResetForms);
    fixture.detectChanges();
    const [plainForm, standaloneForm] = (
      fixture.nativeElement as HTMLElement
    ).querySelectorAll('form');
    const input = plainForm.querySelector('input') as HTMLInputElement;
    const standalone = standaloneForm.querySelector(
      'input',
    ) as HTMLInputElement;
    const { code, completions } = fixture.componentInstance;

    edit(input, '001234');
    plainForm.addEventListener('reset', (event) => event.preventDefault(), {
      once: true,
    });
    plainForm.reset();
    await Promise.resolve();
    expect(input.value).toBe('001234');
    edit(input, '001234');
    expect(completions).toEqual(['001234']);

    window.addEventListener('reset', (event) => event.preventDefault(), {
      once: true,
    });
    plainForm.reset();
    await Promise.resolve();
    expect(input.value).toBe('001234');
    edit(input, '001234');
    expect(completions).toEqual(['001234']);

    plainForm.reset();
    await Promise.resolve();
    expect(input.value).toBe('');
    expect(completions).toEqual(['001234']);
    edit(input, '001234');
    expect(completions).toEqual(['001234', '001234']);

    edit(standalone, '005678');
    window.addEventListener('reset', (event) => event.preventDefault(), {
      once: true,
    });
    standaloneForm.reset();
    await Promise.resolve();
    expect(code.value).toBe('005678');
    expect(standalone.value).toBe('005678');
    standaloneForm.reset();
    await Promise.resolve();
    expect(code.value).toBe('000111');
    expect(new FormData(standaloneForm).get('code')).toBe('000111');
    expect(completions).toEqual(['001234', '001234', '005678']);
  });

  it('keeps a write or user edit made after a native reset', async () => {
    const fixture = TestBed.createComponent(NativeResetForms);
    fixture.detectChanges();
    const [plainForm, standaloneForm] = (
      fixture.nativeElement as HTMLElement
    ).querySelectorAll('form');
    const plain = plainForm.querySelector('input') as HTMLInputElement;
    const standalone = standaloneForm.querySelector(
      'input',
    ) as HTMLInputElement;
    const { code } = fixture.componentInstance;

    edit(standalone, '555555');
    standaloneForm.reset();
    code.setValue('000222');
    await Promise.resolve();
    fixture.detectChanges();
    expect(code.value).toBe('000222');
    expect(new FormData(standaloneForm).get('code')).toBe('000222');

    edit(plain, '001234');
    plainForm.reset();
    edit(plain, '006789');
    await Promise.resolve();
    fixture.detectChanges();
    expect(new FormData(plainForm).get('code')).toBe('006789');
    edit(plain, '00678x9');
    expect(plain.value).toBe('006789');
  });

  it('observes native reset events from a form inside Shadow DOM', async () => {
    const fixture = TestBed.createComponent(ShadowResetForm);
    fixture.detectChanges();
    const form = (
      fixture.nativeElement as HTMLElement
    ).shadowRoot?.querySelector('form');
    if (!form) throw new Error('Expected a form inside the shadow root.');
    const [plain, standalone] = form.querySelectorAll('input');
    const { code, completions } = fixture.componentInstance;

    edit(plain, '123456');
    edit(standalone, '555555');
    fixture.detectChanges();
    form.reset();
    await Promise.resolve();
    fixture.detectChanges();
    expect(code.value).toBe('000111');
    expect(new FormData(form).get('standalone')).toBe('000111');
    edit(plain, '123456');
    expect(completions).toEqual(['123456', '123456']);
  });

  it('revalidates changes to length and required without completing the existing value', () => {
    const { fixture, input, host } = mountForm();
    host.required.set(true);
    fixture.detectChanges();
    expect(host.code.errors).toEqual({ required: true });
    expect(input.required).toBe(true);
    host.code.setValue('0001');
    host.length.set(4);
    fixture.detectChanges();
    expect(input.pattern).toBe('[0-9]{4}');
    expect(host.code.valid).toBe(true);
    host.length.set(8);
    fixture.detectChanges();
    expect(host.code.errors).toEqual({
      verificationCodeLength: { requiredLength: 8, actualLength: 4 },
    });
    expect(input.value).toBe('0001');
    expect(host.completions).toEqual([]);

    edit(input, '00012345');
    expect(host.code.valid).toBe(true);
    expect(host.completions).toEqual(['00012345']);
  });

  it('supports numeric attributes and defaults invalid length settings to six', () => {
    const fixture = TestBed.createComponent(JpVerificationCodeInput);
    for (const length of [3, 9, 4.5, 'missing']) {
      fixture.componentRef.setInput('length', length);
      fixture.detectChanges();
      expect(fixture.componentInstance.length()).toBe(6);
    }
    fixture.componentRef.setInput('length', '4');
    fixture.detectChanges();
    expect(fixture.componentInstance.length()).toBe(4);
    expect(fixture.componentInstance.validate(new FormControl(1234))).toEqual({
      verificationCodeFormat: true,
    });
    expect(
      fixture.componentInstance.validate(new FormControl('０１２３')),
    ).toEqual({
      verificationCodeFormat: true,
    });
  });

  it('marks touched on blur and preserves native read-only and disabled form behavior', () => {
    const { fixture, input, form, host } = mountForm();
    host.code.setValue('012345');
    expect(host.code.touched).toBe(false);
    input.dispatchEvent(new Event('blur'));
    expect(host.code.touched).toBe(true);

    host.readonly.set(true);
    fixture.detectChanges();
    expect(input.readOnly).toBe(true);
    expect(new FormData(form).get('code')).toBe('012345');
    host.code.disable();
    fixture.detectChanges();
    expect(input.disabled).toBe(true);
    expect(new FormData(form).get('code')).toBeNull();
    host.code.enable();
    fixture.detectChanges();
    expect(input.disabled).toBe(false);
    expect(host.completions).toEqual([]);
  });

  it('waits for composition to finish and accepts commits reported only through change', () => {
    const { input, host } = mountForm();
    input.value = '00123';
    input.dispatchEvent(new InputEvent('input', { isComposing: true }));
    expect(host.code.value).toBe('');
    input.value = '001234';
    input.dispatchEvent(new Event('compositionend'));
    input.dispatchEvent(new InputEvent('input'));
    expect(host.completions).toEqual(['001234']);

    input.value = '000789';
    input.dispatchEvent(new Event('change'));
    expect(host.code.value).toBe('000789');
    expect(host.completions).toEqual(['001234', '000789']);
  });
});
