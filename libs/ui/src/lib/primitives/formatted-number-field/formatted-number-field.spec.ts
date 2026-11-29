import { Component, signal, ViewEncapsulation } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import {
  JpFormattedNumberField,
  type JpFormattedNumberFormat,
} from './formatted-number-field';

@Component({
  imports: [JpFormattedNumberField, ReactiveFormsModule],
  template: `
    <p id="amount-context">Enter the exact amount.</p>
    <form [formGroup]="form" ngNativeValidate>
      <jp-formatted-number-field
        id="amount-entry"
        [name]="name()"
        label="Amount"
        hint="Use the selected currency."
        ariaDescribedBy="amount-context"
        formControlName="amount"
        [locale]="locale()"
        [format]="format()"
        [currency]="currency()"
        [min]="min()"
        [max]="max()"
        [minimumFractionDigits]="minimumFractionDigits()"
        [maximumFractionDigits]="maximumFractionDigits()"
        [required]="required()"
        [readonly]="readonly()"
      />
      <button type="submit">Submit</button>
      <button type="reset">Reset</button>
    </form>
  `,
})
class FormHost {
  readonly name = signal('amount');
  readonly locale = signal('en-US');
  readonly format = signal<JpFormattedNumberFormat>('decimal');
  readonly currency = signal('');
  readonly min = signal<string | null>(null);
  readonly max = signal<string | null>(null);
  readonly minimumFractionDigits = signal<number | null>(null);
  readonly maximumFractionDigits = signal<number | null>(null);
  readonly required = signal(false);
  readonly readonly = signal(false);
  readonly amount = new FormControl<string | null>('1234.5', {
    nonNullable: true,
  });
  readonly form = new FormGroup({ amount: this.amount });
}

@Component({
  imports: [JpFormattedNumberField, FormsModule, ReactiveFormsModule],
  template: `
    <form ngNoForm>
      <jp-formatted-number-field
        [formControl]="amount"
        ariaLabel="Deferred amount"
        name="amount"
      />
    </form>
    <form ngNoForm>
      <jp-formatted-number-field label="Plain amount" name="amount" />
      <jp-formatted-number-field label="Unnamed amount" />
    </form>
    <jp-formatted-number-field
      id="model-amount"
      label="Model amount"
      [(ngModel)]="model"
    />
  `,
})
class StandaloneHost {
  readonly amount = new FormControl<string | null>('5', {
    nonNullable: true,
    updateOn: 'blur',
  });
  model: string | null = '9.25';
}

@Component({
  imports: [JpFormattedNumberField],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <form>
      <jp-formatted-number-field label="Amount" name="amount" />
      <input type="hidden" name="amount" value="10" />
    </form>
  `,
})
class ShadowFormHost {}

@Component({
  imports: [JpFormattedNumberField, FormsModule],
  template: `
    <form>
      <jp-formatted-number-field
        label="Registered amount"
        name="registered"
        [(ngModel)]="registered"
      />
      <jp-formatted-number-field
        label="Standalone amount"
        name="standalone"
        [ngModelOptions]="{ standalone: true }"
        [(ngModel)]="standalone"
      />
    </form>
  `,
})
class TemplateFormHost {
  registered: string | null = '20';
  standalone: string | null = '30';
}

function typeValue(input: HTMLInputElement, value: string) {
  input.value = value;
  input.dispatchEvent(new InputEvent('input', { bubbles: true }));
}

describe('JpFormattedNumberField', () => {
  let fixture: ComponentFixture<FormHost>;
  let host: FormHost;
  let form: HTMLFormElement;
  let input: HTMLInputElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(FormHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
    form = fixture.nativeElement.querySelector('form');
    input = form.querySelector('input[type="text"]') as HTMLInputElement;
  });

  const localizations: readonly [
    string,
    JpFormattedNumberFormat,
    string,
    string,
    string,
  ][] = [
    [
      'en-US',
      'decimal',
      '',
      '9007199254740993.1234567890123456789',
      '9,007,199,254,740,993.1234567890123456789',
    ],
    ['de-DE', 'currency', 'EUR', '1234.567', '1.234,567\u00a0€'],
    ['fr-FR', 'currency', 'EUR', '-1234.5', '-1\u202f234,50\u00a0€'],
    ['hi-IN', 'decimal', '', '-12345678.123456789', '-1,23,45,678.123456789'],
    ['ar-EG', 'percent', '', '-0.125', '\u061c-١٢٫٥٪\u061c'],
    ['ja-JP', 'currency', 'JPY', '1234', '￥1,234'],
  ];

  it.each(localizations)(
    'formats and parses %s %s without changing its exact decimal',
    (locale, format, currency, canonical, localized) => {
      host.locale.set(locale);
      host.format.set(format);
      host.currency.set(currency);
      host.amount.setValue(canonical);
      fixture.detectChanges();
      expect(input.value).toBe(localized);
      expect(new FormData(form).getAll('amount')).toEqual([canonical]);

      host.amount.setValue(null);
      fixture.detectChanges();
      input.focus();
      typeValue(input, localized);
      expect(host.amount.value).toBe(canonical);
      expect(new FormData(form).getAll('amount')).toEqual([canonical]);
      input.blur();
      fixture.detectChanges();
      expect(input.value).toBe(localized);
      expect(host.amount.valid).toBe(true);
    },
  );

  it('retains exact decimals beyond the magnitude and precision of Intl value formatting', () => {
    const large = '1234' + '0'.repeat(310);
    const tiny = '0.' + '0'.repeat(355) + '1';
    host.amount.setValue(large + tiny.slice(1));
    fixture.detectChanges();
    expect(input.value.replace(/,/g, '')).toBe(large + tiny.slice(1));
    typeValue(input, tiny);
    expect(host.amount.value).toBe(tiny);
    expect(new FormData(form).get('amount')).toBe(tiny);
  });

  it.each([
    '-',
    '1.',
    '1,',
    '1,,3',
    '1e9',
    'Infinity',
    'NaN',
    '+-2',
    '12,34.50',
  ])(
    'preserves %s and immediately clears the previous native value',
    (draft) => {
      input.focus();
      typeValue(input, draft);
      expect(host.amount.value).toBeNull();
      expect(host.amount.errors).toEqual({
        formattedNumber: { reason: 'format' },
      });
      expect(new FormData(form).has('amount')).toBe(false);
      expect(input.validity.customError).toBe(true);
      input.blur();
      fixture.detectChanges();
      expect(input.value).toBe(draft);
      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(input.getAttribute('aria-describedby')).toBe(
        'amount-entry-error amount-context',
      );
      expect(form.querySelector('[role="alert"]')?.textContent).toContain(
        'Use the required format.',
      );

      input.focus();
      expect(input.value).toBe(draft);
      typeValue(input, '00204.900');
      expect(host.amount.value).toBe('204.9');
      expect(new FormData(form).getAll('amount')).toEqual(['204.9']);
      input.blur();
      fixture.detectChanges();
      expect(input.value).toBe('204.9');
      expect(input.getAttribute('aria-invalid')).toBeNull();
      expect(input.getAttribute('aria-describedby')).toBe(
        'amount-entry-hint amount-context',
      );
    },
  );

  it('uses only the active locale separators and preserves the active edit on locale changes', () => {
    host.locale.set('de-DE');
    fixture.detectChanges();
    input.focus();
    typeValue(input, '1,');
    host.locale.set('en-US');
    fixture.detectChanges();
    expect(input.value).toBe('1,');
    typeValue(input, '1,25');
    expect(host.amount.value).toBe('1.25');
    input.blur();
    fixture.detectChanges();
    expect(input.value).toBe('1.25');

    host.locale.set('ar-EG');
    fixture.detectChanges();
    typeValue(input, '1.25');
    expect(host.amount.value).toBeNull();
    typeValue(input, '١٫٢٥');
    expect(host.amount.value).toBe('1.25');
    host.locale.set('hi-IN');
    fixture.detectChanges();
    typeValue(input, '123,456,789');
    expect(host.amount.value).toBeNull();
    typeValue(input, '12,34,56,789');
    expect(host.amount.value).toBe('123456789');
  });

  it('validates exact bounds and percent precision without rounding the model or draft', () => {
    host.min.set('9007199254740993.0000000000000000001');
    host.max.set('9007199254740993.0000000000000000003');
    fixture.detectChanges();
    typeValue(input, '9007199254740993.0000000000000000002');
    expect(host.amount.errors).toBeNull();
    typeValue(input, '9007199254740993.0000000000000000004');
    expect(host.amount.value).toBe('9007199254740993.0000000000000000004');
    expect(host.amount.errors).toEqual({ formattedNumber: { reason: 'max' } });
    expect(new FormData(form).has('amount')).toBe(false);

    host.format.set('percent');
    host.min.set('0.01');
    host.max.set('0.02');
    host.minimumFractionDigits.set(2);
    host.maximumFractionDigits.set(2);
    fixture.detectChanges();
    input.focus();
    typeValue(input, '1.251');
    expect(host.amount.value).toBe('0.01251');
    expect(host.amount.errors).toEqual({
      formattedNumber: { reason: 'precision' },
    });
    input.blur();
    fixture.detectChanges();
    expect(input.value).toBe('1.251');
    input.focus();
    typeValue(input, '1.2');
    input.blur();
    fixture.detectChanges();
    expect(input.value).toBe('1.20%');
    expect(new FormData(form).getAll('amount')).toEqual(['0.012']);
  });

  it('checks required and invalid configuration and updates the native form when disabled', () => {
    input.focus();
    typeValue(input, '');
    expect(host.amount.valid).toBe(true);
    expect(new FormData(form).has('amount')).toBe(false);
    host.required.set(true);
    fixture.detectChanges();
    expect(host.amount.errors).toEqual({ required: true });
    expect(form.checkValidity()).toBe(false);
    host.min.set('10');
    host.max.set('5');
    fixture.detectChanges();
    expect(host.amount.getError('formattedNumber')).toEqual({
      reason: 'configuration',
    });
    host.min.set(null);
    host.max.set(null);
    host.format.set('currency');
    fixture.detectChanges();
    expect(host.amount.getError('formattedNumber')).toEqual({
      reason: 'configuration',
    });
    host.currency.set('USD');
    host.amount.setValue('0');
    host.readonly.set(true);
    fixture.detectChanges();
    expect(input.readOnly).toBe(true);
    expect(new FormData(form).getAll('amount')).toEqual(['0']);
    host.amount.disable();
    expect(input.disabled).toBe(true);
    expect(new FormData(form).has('amount')).toBe(false);
    host.amount.enable();
    fixture.detectChanges();
    expect(new FormData(form).getAll('amount')).toEqual(['0']);
  });

  it('blocks malformed bounds, invalid precision, unsupported locales, and a minimum violation', () => {
    const configurationError = { formattedNumber: { reason: 'configuration' } };
    host.min.set('1e-2');
    fixture.detectChanges();
    expect(host.amount.errors).toEqual(configurationError);
    host.min.set(null);
    host.max.set('hi');
    fixture.detectChanges();
    expect(host.amount.errors).toEqual(configurationError);
    host.max.set(null);
    host.minimumFractionDigits.set(101);
    fixture.detectChanges();
    expect(host.amount.errors).toEqual(configurationError);
    host.minimumFractionDigits.set(-1);
    fixture.detectChanges();
    expect(host.amount.errors).toEqual(configurationError);
    host.minimumFractionDigits.set(3);
    host.maximumFractionDigits.set(2);
    fixture.detectChanges();
    expect(host.amount.errors).toEqual(configurationError);
    host.minimumFractionDigits.set(null);
    host.maximumFractionDigits.set(null);
    host.locale.set('zz-ZZ');
    fixture.detectChanges();
    typeValue(input, '90');
    expect(host.amount.errors).toEqual(configurationError);
    expect(input.value).toBe('90');
    expect(new FormData(form).has('amount')).toBe(false);
    host.locale.set('en-US');
    host.min.set('0');
    fixture.detectChanges();
    typeValue(input, '-9');
    expect(host.amount.value).toBe('-9');
    expect(host.amount.errors).toEqual({ formattedNumber: { reason: 'min' } });
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(form.querySelector('[role="alert"]')?.textContent).toContain(
      'Enter a value within the allowed range.',
    );
  });

  it('reports a malformed programmatic value and clears it when the model resets', () => {
    host.amount.setValue('1e5');
    fixture.detectChanges();
    expect(input.value).toBe('1e5');
    expect(host.amount.errors).toEqual({
      formattedNumber: { reason: 'format' },
    });
    expect(new FormData(form).has('amount')).toBe(false);
    expect(form.checkValidity()).toBe(false);
    fixture.detectChanges();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    host.amount.reset(null);
    fixture.detectChanges();
    expect(input.value).toBe('');
    expect(input.validity.valid).toBe(true);
    expect(host.amount.valid).toBe(true);
  });

  it('keeps read-only and disabled values in the model during synthetic edit events', () => {
    host.readonly.set(true);
    fixture.detectChanges();
    input.dispatchEvent(new Event('focus'));
    input.dispatchEvent(
      new CompositionEvent('compositionstart', { bubbles: true }),
    );
    typeValue(input, '7');
    expect(host.amount.value).toBe('1234.5');
    expect(new FormData(form).get('amount')).toBe('1234.5');
    host.amount.disable();
    input.dispatchEvent(new Event('focus'));
    typeValue(input, '6');
    expect(host.amount.value).toBe('1234.5');
    expect(new FormData(form).has('amount')).toBe(false);
  });

  it('keeps labels and text editing selection and commits completed composition once', () => {
    expect(form.querySelector('label')?.htmlFor).toBe(input.id);
    expect(input.name).toBe('');
    expect(input.getAttribute('inputmode')).toBe('decimal');
    const changes: (string | null)[] = [];
    host.amount.valueChanges.subscribe((value) => changes.push(value));
    input.focus();
    input.dispatchEvent(
      new CompositionEvent('compositionstart', { bubbles: true }),
    );
    typeValue(input, '6');
    fixture.detectChanges();
    expect(input.value).toBe('6');
    expect(host.amount.value).toBe('1234.5');
    expect(new FormData(form).has('amount')).toBe(false);
    input.value = '612.25';
    input.setSelectionRange(1, 1);
    input.dispatchEvent(
      new CompositionEvent('compositionend', { bubbles: true }),
    );
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    fixture.detectChanges();
    expect(changes).toEqual(['612.25']);
    expect(input.selectionStart).toBe(1);
    expect(input.selectionEnd).toBe(1);
    expect(new FormData(form).get('amount')).toBe('612.25');
  });

  it('maps the caret into a plain edit value when focus removes currency and grouping', () => {
    host.locale.set('de-DE');
    host.format.set('currency');
    host.currency.set('EUR');
    fixture.detectChanges();
    expect(input.value).toBe('1.234,50\u00a0€');

    input.setSelectionRange(3, 5, 'forward');
    input.focus();
    fixture.detectChanges();
    expect(input.value).toBe('1234,50');
    expect(input.selectionStart).toBe(2);
    expect(input.selectionEnd).toBe(4);
    input.blur();
    expect(input.value).toBe('1.234,50\u00a0€');

    input.setSelectionRange(input.value.length, input.value.length);
    input.focus();
    expect(input.selectionStart).toBe(input.value.length);
    input.setRangeText('1', input.value.length, input.value.length, 'end');
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    expect(host.amount.value).toBe('1234.501');
    input.blur();
    expect(input.value).toBe('1.234,501\u00a0€');
  });

  it('normalizes external values for display and FormData without writing them back', () => {
    host.amount.setValue('00012.3400');
    fixture.detectChanges();
    expect(host.amount.value).toBe('00012.3400');
    expect(input.value).toBe('12.34');
    expect(new FormData(form).get('amount')).toBe('12.34');
    typeValue(input, '-000.000');
    expect(host.amount.value).toBe('0');
    expect(new FormData(form).get('amount')).toBe('0');
  });

  it('resets both Angular forms and the native editor after an incomplete draft', () => {
    input.focus();
    typeValue(input, '-');
    input.blur();
    fixture.detectChanges();
    expect(host.amount.dirty).toBe(true);
    expect(host.amount.touched).toBe(true);
    host.amount.reset();
    expect(new FormData(form).get('amount')).toBe('1234.5');
    fixture.detectChanges();
    expect(input.value).toBe('1,234.5');
    expect(input.validity.valid).toBe(true);
    expect(host.amount.pristine).toBe(true);
    expect(host.amount.untouched).toBe(true);

    input.focus();
    typeValue(input, '9.');
    form.reset();
    expect(input.value).toBe('1234.5');
    expect(new FormData(form).getAll('amount')).toEqual(['1234.5']);
    expect(host.amount.value).toBe('1234.5');
    expect(host.amount.untouched).toBe(true);
  });

  it('respects deferred Angular commits, template forms, and standalone native resets', async () => {
    const standalone = TestBed.createComponent(StandaloneHost);
    standalone.detectChanges();
    await standalone.whenStable();
    const [deferredForm, nativeForm] =
      standalone.nativeElement.querySelectorAll(
        'form',
      ) as NodeListOf<HTMLFormElement>;
    const deferred = deferredForm.querySelector(
      'input[type="text"]',
    ) as HTMLInputElement;
    const [plain, unnamed] =
      nativeForm.querySelectorAll<HTMLInputElement>('input[type="text"]');
    const model = standalone.nativeElement.querySelector(
      '#model-amount',
    ) as HTMLInputElement;
    expect(deferred.getAttribute('aria-label')).toBe('Deferred amount');
    expect(model.value).toBe('9.25');
    typeValue(model, '3.75');
    expect(standalone.componentInstance.model).toBe('3.75');

    deferred.focus();
    typeValue(deferred, '7.50');
    expect(standalone.componentInstance.amount.value).toBe('5');
    expect(new FormData(deferredForm).get('amount')).toBe('7.5');
    typeValue(deferred, '-');
    expect(new FormData(deferredForm).has('amount')).toBe(false);
    deferred.blur();
    expect(standalone.componentInstance.amount.value).toBeNull();
    expect(standalone.componentInstance.amount.invalid).toBe(true);
    deferredForm.reset();
    await standalone.whenStable();
    expect(deferred.value).toBe('5');
    expect(new FormData(deferredForm).get('amount')).toBe('5');

    typeValue(plain, '100');
    typeValue(unnamed, '999');
    expect(new FormData(nativeForm).getAll('amount')).toEqual(['100']);
    expect(Array.from(new FormData(nativeForm).keys())).toEqual(['amount']);
    nativeForm.addEventListener('reset', (event) => event.preventDefault(), {
      once: true,
    });
    nativeForm.reset();
    await standalone.whenStable();
    expect(new FormData(nativeForm).get('amount')).toBe('100');
    nativeForm.reset();
    expect(new FormData(nativeForm).has('amount')).toBe(false);
    await standalone.whenStable();
    expect(new FormData(nativeForm).has('amount')).toBe(false);
    expect(plain.value).toBe('');
    expect(unnamed.value).toBe('');
  });

  it('resets the named field inside a shadow form without removing another field of the same name', async () => {
    const shadowFixture = TestBed.createComponent(ShadowFormHost);
    shadowFixture.detectChanges();
    await shadowFixture.whenStable();
    const root = (shadowFixture.nativeElement as HTMLElement)
      .shadowRoot as ShadowRoot;
    const shadowForm = root.querySelector('form') as HTMLFormElement;
    const editor = shadowForm.querySelector(
      'input[type="text"]',
    ) as HTMLInputElement;
    typeValue(editor, '75');
    root.addEventListener('reset', (event) => event.preventDefault(), {
      once: true,
    });
    shadowForm.reset();
    expect(new FormData(shadowForm).getAll('amount')).toEqual(['75', '10']);
    await shadowFixture.whenStable();
    expect(editor.value).toBe('75');

    shadowForm.reset();
    expect(new FormData(shadowForm).getAll('amount')).toEqual(['10']);
    await shadowFixture.whenStable();
    expect(editor.value).toBe('');
    // Re-entering the same value confirms the draft state reset too.
    typeValue(editor, '75');
    expect(new FormData(shadowForm).getAll('amount')).toEqual(['75', '10']);
  });

  it('preserves an edit or a model write made immediately after a native reset', async () => {
    const standalone = TestBed.createComponent(StandaloneHost);
    standalone.detectChanges();
    await standalone.whenStable();
    const [deferredForm, nativeForm] =
      standalone.nativeElement.querySelectorAll(
        'form',
      ) as NodeListOf<HTMLFormElement>;
    const editor = nativeForm.querySelector(
      'input[type="text"]',
    ) as HTMLInputElement;
    typeValue(editor, '75');
    nativeForm.reset();
    expect(new FormData(nativeForm).has('amount')).toBe(false);
    typeValue(editor, '75');

    deferredForm.reset();
    standalone.componentInstance.amount.setValue('7.25');
    await standalone.whenStable();
    expect(new FormData(nativeForm).get('amount')).toBe('75');
    expect(new FormData(deferredForm).get('amount')).toBe('7.25');

    window.addEventListener(
      'reset',
      () => standalone.componentInstance.amount.setValue('9.5'),
      { once: true },
    );
    deferredForm.reset();
    await standalone.whenStable();
    expect(new FormData(deferredForm).get('amount')).toBe('9.5');
    expect(
      deferredForm.querySelector<HTMLInputElement>('input[type="text"]')?.value,
    ).toBe('9.5');
  });

  it('resets registered and standalone template controls without submitting their prior values', async () => {
    const template = TestBed.createComponent(TemplateFormHost);
    template.detectChanges();
    await template.whenStable();
    const templateForm = (template.nativeElement as HTMLElement).querySelector(
      'form',
    ) as HTMLFormElement;
    const [registered, standalone] =
      templateForm.querySelectorAll<HTMLInputElement>('input[type="text"]');
    expect(new FormData(templateForm).get('registered')).toBe('20');
    expect(new FormData(templateForm).get('standalone')).toBe('30');

    typeValue(registered, '21');
    typeValue(standalone, '31');
    templateForm.reset();
    expect(new FormData(templateForm).has('registered')).toBe(false);
    expect(new FormData(templateForm).has('standalone')).toBe(false);
    await template.whenStable();
    expect(template.componentInstance.registered).toBeNull();
    expect(template.componentInstance.standalone).toBeNull();
    expect(registered.value).toBe('');
    expect(standalone.value).toBe('');
  });

  it('leaves a field intact when a reset listener moves it to a different form', async () => {
    const standalone = TestBed.createComponent(StandaloneHost);
    standalone.detectChanges();
    await standalone.whenStable();
    const [destination, origin] = (
      standalone.nativeElement as HTMLElement
    ).querySelectorAll('form');
    const field = origin.querySelector(
      'jp-formatted-number-field',
    ) as HTMLElement;
    const editor = field.querySelector(
      'input[type="text"]',
    ) as HTMLInputElement;
    typeValue(editor, '75');

    window.addEventListener('reset', () => destination.append(field), {
      once: true,
    });
    origin.reset();
    await standalone.whenStable();
    expect(editor.value).toBe('75');
    expect(new FormData(origin).has('amount')).toBe(false);
    expect(new FormData(destination).getAll('amount')).toEqual(['5', '75']);

    destination.reset();
    await standalone.whenStable();
    expect(editor.value).toBe('');
    expect(new FormData(destination).getAll('amount')).toEqual(['5']);
  });

  it('reconciles consecutive native resets only once for a standalone control', async () => {
    const standalone = TestBed.createComponent(StandaloneHost);
    standalone.detectChanges();
    await standalone.whenStable();
    const deferredForm = (
      standalone.nativeElement as HTMLElement
    ).querySelector('form') as HTMLFormElement;
    const amount = standalone.componentInstance.amount;
    const changes: (string | null)[] = [];
    amount.valueChanges.subscribe((value) => changes.push(value));
    const editor = deferredForm.querySelector(
      'input[type="text"]',
    ) as HTMLInputElement;
    typeValue(editor, '75');

    deferredForm.reset();
    deferredForm.reset();
    expect(new FormData(deferredForm).has('amount')).toBe(false);
    await standalone.whenStable();
    expect(changes).toEqual(['5']);
    expect(editor.value).toBe('5');
    expect(new FormData(deferredForm).get('amount')).toBe('5');
  });

  it('restores the registered model on native reset while the field has no submission name', () => {
    host.name.set('');
    fixture.detectChanges();
    typeValue(input, '75');
    expect(host.amount.value).toBe('75');
    form.reset();
    expect(host.amount.value).toBe('1234.5');
    expect(input.value).toBe('1,234.5');
    expect(new FormData(form).has('amount')).toBe(false);
  });

  it('does not interrupt composition started during a native reset', async () => {
    const standalone = TestBed.createComponent(StandaloneHost);
    standalone.detectChanges();
    await standalone.whenStable();
    const nativeForm = (
      standalone.nativeElement as HTMLElement
    ).querySelectorAll('form')[1];
    const editor = nativeForm.querySelector(
      'input[type="text"]',
    ) as HTMLInputElement;
    typeValue(editor, '75');

    window.addEventListener(
      'reset',
      () =>
        editor.dispatchEvent(
          new CompositionEvent('compositionstart', { bubbles: true }),
        ),
      { once: true },
    );
    nativeForm.reset();
    await standalone.whenStable();
    typeValue(editor, '12.5');
    expect(new FormData(nativeForm).has('amount')).toBe(false);
    editor.dispatchEvent(
      new CompositionEvent('compositionend', { bubbles: true }),
    );
    expect(new FormData(nativeForm).get('amount')).toBe('12.5');
  });

  it('does not reset a standalone model after its field is destroyed', async () => {
    const standalone = TestBed.createComponent(StandaloneHost);
    standalone.detectChanges();
    await standalone.whenStable();
    const deferredForm = (
      standalone.nativeElement as HTMLElement
    ).querySelector('form') as HTMLFormElement;
    const amount = standalone.componentInstance.amount;
    amount.setValue('8');
    deferredForm.reset();
    standalone.destroy();
    await Promise.resolve();
    expect(amount.value).toBe('8');
  });

  it('keeps the edited values when a window listener cancels a native reset', async () => {
    const standalone = TestBed.createComponent(StandaloneHost);
    standalone.detectChanges();
    await standalone.whenStable();
    const [deferredForm, nativeForm] =
      standalone.nativeElement.querySelectorAll(
        'form',
      ) as NodeListOf<HTMLFormElement>;
    const deferred = deferredForm.querySelector(
      'input[type="text"]',
    ) as HTMLInputElement;
    const plain = nativeForm.querySelector(
      'input[type="text"]',
    ) as HTMLInputElement;
    deferred.focus();
    typeValue(deferred, '7.5');
    deferred.blur();
    typeValue(plain, '100');

    const cancel = (event: Event) => event.preventDefault();
    window.addEventListener('reset', cancel);
    try {
      deferredForm.reset();
      nativeForm.reset();
      await standalone.whenStable();
      expect(standalone.componentInstance.amount.value).toBe('7.5');
      expect(deferred.value).toBe('7.5');
      expect(new FormData(deferredForm).get('amount')).toBe('7.5');
      expect(plain.value).toBe('100');
      expect(new FormData(nativeForm).get('amount')).toBe('100');
    } finally {
      window.removeEventListener('reset', cancel);
    }
  });
});
