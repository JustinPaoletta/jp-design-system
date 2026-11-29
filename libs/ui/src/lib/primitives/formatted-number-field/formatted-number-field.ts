import { isPlatformBrowser } from '@angular/common';
import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  forwardRef,
  inject,
  Injector,
  input,
  LOCALE_ID,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import {
  type AbstractControl,
  type ControlValueAccessor,
  FormControlDirective,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  NgControl,
  NgModel,
  type ValidationErrors,
  type Validator,
} from '@angular/forms';
import { JP_MESSAGES } from '../../i18n';
import { injectGeneratedId } from '../shared/generated-id';
import {
  JP_CONTROL_SIZES,
  type JpControlSize,
} from '../shared/primitive-types';
import {
  controlSizeToCssVar,
  createStringUnionTransform,
} from '../shared/token-maps';
import {
  canonicalDecimal,
  compareDecimals,
  displayFractionDigits,
  editableLocalizedDecimal,
  emptyEntry,
  formatLocalizedDecimal,
  localizedDecimal,
  parseLocalizedDecimal,
  type DecimalEntry,
  type LocalizedDecimal,
  type NumberFormat,
} from './localized-decimal';

export type JpFormattedNumberFormat = NumberFormat;

type Issue =
  | 'configuration'
  | 'format'
  | 'required'
  | 'precision'
  | 'min'
  | 'max';

@Component({
  selector: 'jp-formatted-number-field',
  templateUrl: './formatted-number-field.html',
  styleUrl: './formatted-number-field.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'jp-input',
    '[attr.id]': 'null',
    '[class.jp-input--sm]': 'size() === "sm"',
    '[class.jp-input--lg]': 'size() === "lg"',
    '[class.jp-input--invalid]': 'fieldError() !== ""',
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => JpFormattedNumberField),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => JpFormattedNumberField),
      multi: true,
    },
  ],
})
export class JpFormattedNumberField implements ControlValueAccessor, Validator {
  private readonly messages = inject(JP_MESSAGES).forms;
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly generatedId = injectGeneratedId('jp-formatted-number');
  private readonly control = viewChild<ElementRef<HTMLInputElement>>('control');
  private readonly backing = viewChild<ElementRef<HTMLInputElement>>('backing');
  private readonly entry = signal<DecimalEntry>(emptyEntry);
  private readonly draft = signal<string | null>(null);
  private readonly formDisabled = signal(false);
  private readonly composing = signal(false);
  private readonly showIssue = signal(false);
  private editingLocale: LocalizedDecimal | null = null;
  private lastInput: string | null = null;
  private pendingReset: Event | null = null;
  private editRevision = 0;
  private changed: (value: string | null) => void = () => undefined;
  private touched: () => void = () => undefined;
  private validatorChanged: () => void = () => undefined;

  readonly format = input<JpFormattedNumberFormat>('decimal');
  readonly locale = input(inject(LOCALE_ID));
  readonly currency = input('');
  readonly min = input<string | null>(null);
  readonly max = input<string | null>(null);
  readonly minimumFractionDigits = input<number | null>(null);
  readonly maximumFractionDigits = input<number | null>(null);
  readonly label = input('');
  readonly ariaLabel = input('');
  readonly ariaDescribedBy = input('');
  readonly id = input('');
  readonly name = input('');
  readonly hint = input('');
  readonly error = input('');
  readonly required = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly size = input<JpControlSize, unknown>('md', {
    transform: createStringUnionTransform(JP_CONTROL_SIZES, 'md'),
  });

  private readonly profile = computed(() =>
    localizedDecimal(this.locale(), this.format(), this.currency()),
  );
  private readonly limits = computed(() => {
    const minInput = this.min();
    const maxInput = this.max();
    const min = canonicalDecimal(minInput);
    const max = canonicalDecimal(maxInput);
    const maximum = this.maximumFractionDigits();
    const defaultMinimum = this.profile()?.currencyFractionDigits ?? 0;
    const minimum =
      this.minimumFractionDigits() ??
      Math.min(defaultMinimum, maximum ?? Infinity);
    if (
      (minInput !== null && min === null) ||
      (maxInput !== null && max === null) ||
      (min !== null && max !== null && compareDecimals(min, max) > 0) ||
      !Number.isInteger(minimum) ||
      minimum < 0 ||
      minimum > 100 ||
      (maximum !== null &&
        (!Number.isSafeInteger(maximum) || maximum < minimum))
    )
      return null;
    return { min, max, minimum, maximum };
  });
  private readonly issue = computed(() => this.getIssue(this.entry()));
  protected readonly resolvedId = computed(() => this.id() || this.generatedId);
  protected readonly controlHeight = computed(() =>
    controlSizeToCssVar(this.size()),
  );
  protected readonly isDisabled = computed(
    () => this.disabled() || this.formDisabled(),
  );
  protected readonly displayValue = computed(() => {
    const draft = this.draft();
    if (draft !== null) return draft;
    const value = this.entry().value;
    const profile = this.profile();
    if (value === null || profile === null) return value ?? '';
    return formatLocalizedDecimal(value, profile, this.limits()?.minimum ?? 0);
  });
  protected readonly fieldError = computed(
    () =>
      this.error() ||
      (this.showIssue() && !this.composing() ? this.message(this.issue()) : ''),
  );
  protected readonly describedBy = computed(() => {
    const id = this.resolvedId();
    const local = this.fieldError()
      ? id + '-error'
      : this.hint()
        ? id + '-hint'
        : '';
    return [local, this.ariaDescribedBy()].filter(Boolean).join(' ') || null;
  });
  protected readonly submittedValue = computed(() =>
    this.isDisabled() || this.composing() || this.issue()
      ? null
      : this.entry().value,
  );

  constructor() {
    effect(() => {
      this.profile();
      this.limits();
      this.required();
      untracked(() => this.validatorChanged());
    });
    afterRenderEffect(() => this.syncNative());
    afterRenderEffect((onCleanup) => {
      const input = this.control()?.nativeElement;
      if (!input) return;
      const backing = this.backing()?.nativeElement;
      if (backing?.defaultChecked) {
        const checked = backing.checked;
        backing.defaultChecked = false;
        backing.checked = checked;
      }
      // Native reset bubbles to its own root, including an enclosing shadow root.
      const root = input.getRootNode();
      const reset = (event: Event) => this.onFormReset(event);
      root.addEventListener('reset', reset);
      onCleanup(() => root.removeEventListener('reset', reset));
    });
  }

  writeValue(value: unknown): void {
    this.editRevision++;
    const canonical = canonicalDecimal(value);
    const malformed = value != null && canonical === null;
    this.entry.set({ value: canonical, malformed });
    this.draft.set(malformed && typeof value === 'string' ? value : null);
    this.composing.set(false);
    this.showIssue.set(false);
    this.editingLocale = null;
    this.lastInput = null;
    this.syncEditor();
    const input = this.browser && this.control()?.nativeElement;
    if (input && input.ownerDocument.activeElement === input)
      this.onFocus(input);
    this.syncNative();
  }

  registerOnChange(fn: (value: string | null) => void): void {
    this.changed = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.touched = fn;
  }

  registerOnValidatorChange(fn: () => void): void {
    this.validatorChanged = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
    this.syncNative();
  }

  validate(control: AbstractControl): ValidationErrors | null {
    const model: unknown = control.value;
    const value = canonicalDecimal(model);
    const malformed = model == null ? this.entry().malformed : value === null;
    const issue = this.getIssue({ value, malformed });
    if (issue === 'required') return { required: true };
    return issue ? { formattedNumber: { reason: issue } } : null;
  }

  protected onFocus(control: HTMLInputElement): void {
    if (this.isDisabled() || this.readonly()) return;
    this.editingLocale = this.profile();
    this.lastInput = null;
    const value = this.entry().value;
    if (this.draft() !== null || value === null || this.editingLocale === null)
      return;
    const edit = editableLocalizedDecimal(
      this.displayValue(),
      value,
      this.editingLocale,
    );
    const start = edit.offset(control.selectionStart ?? 0);
    const end = edit.offset(control.selectionEnd ?? 0);
    const direction = control.selectionDirection ?? 'none';
    this.draft.set(edit.text);
    this.syncEditor();
    control.setSelectionRange(start, end, direction);
  }

  protected onInput(event: Event): void {
    if (this.isDisabled() || this.readonly()) return;
    const value = (event.target as HTMLInputElement).value;
    if (this.composing() || (event as InputEvent).isComposing) {
      if (!this.composing()) this.onCompositionStart();
      this.draft.set(value);
      return;
    }
    this.commit(value);
  }

  protected onCompositionStart(): void {
    if (this.isDisabled() || this.readonly()) return;
    this.editRevision++;
    this.composing.set(true);
    this.syncNative();
  }

  protected onCompositionEnd(control: HTMLInputElement): void {
    if (!this.composing()) return;
    this.composing.set(false);
    this.commit(control.value);
    this.syncNative();
  }

  protected onBlur(control: HTMLInputElement): void {
    this.onCompositionEnd(control);
    this.editingLocale = null;
    if (!this.issue()) this.draft.set(null);
    this.showIssue.set(true);
    this.syncEditor();
    this.touched();
  }

  protected onInvalid(): void {
    this.showIssue.set(true);
  }

  private onFormReset(event: Event): void {
    const input = this.control()?.nativeElement;
    const form = input?.form;
    if (!form || form !== event.target || event.defaultPrevented) return;

    const directive = this.injector.get(NgControl, null, { self: true });
    const backing = this.backing()?.nativeElement;
    if (
      directive &&
      !(directive instanceof FormControlDirective) &&
      !(
        directive instanceof NgModel &&
        (!directive.formDirective || directive.options?.standalone)
      )
    ) {
      // The Angular form has already reset its registered control.
      input.defaultValue = this.displayValue();
      if (backing) backing.defaultChecked = backing.checked;
      return;
    }

    // A successful native reset unchecks the backing input before FormData reads it.
    if (backing?.defaultChecked) {
      const checked = backing.checked;
      backing.defaultChecked = false;
      backing.checked = checked;
    }
    this.pendingReset = event;
    const revision = this.editRevision;
    const synchronize = () => {
      if (this.pendingReset !== event) return;
      this.pendingReset = null;
      if (
        event.defaultPrevented ||
        this.destroyRef.destroyed ||
        input.form !== form
      )
        return;
      if (revision !== this.editRevision) {
        // Native reset may have followed a new value written by a later listener.
        if (!this.composing()) this.syncEditor();
        this.syncNative();
        return;
      }
      if (directive) directive.control?.reset();
      else this.writeValue(null);
      input.defaultValue = this.displayValue();
    };

    queueMicrotask(() => {
      // A browser-initiated reset can still be bubbling during a microtask.
      if (event.eventPhase === Event.NONE) synchronize();
      else setTimeout(synchronize, 0);
    });
  }

  private commit(text: string): void {
    if (this.isDisabled() || this.readonly()) return;
    const reset = this.pendingReset;
    const resetCompleted =
      reset?.eventPhase === Event.NONE && !reset.defaultPrevented;
    if (text === this.lastInput && !resetCompleted) return;
    this.editRevision++;
    const profile = this.editingLocale ?? this.profile();
    const entry = profile
      ? parseLocalizedDecimal(text, profile)
      : { value: null, malformed: Boolean(text.trim()) };
    this.lastInput = text;
    this.draft.set(text);
    this.entry.set(entry);
    // Submit and valueChanges handlers can read FormData before the next render.
    this.syncNative();
    this.changed(entry.value);
  }

  private getIssue({ value, malformed }: DecimalEntry): Issue | null {
    const limits = this.limits();
    if (!this.profile() || !limits) return 'configuration';
    if (malformed) return 'format';
    if (value === null) return this.required() ? 'required' : null;
    if (limits.max !== null && compareDecimals(value, limits.max) > 0)
      return 'max';
    if (limits.min !== null && compareDecimals(value, limits.min) < 0)
      return 'min';
    if (
      limits.maximum !== null &&
      displayFractionDigits(value, this.format()) > limits.maximum
    )
      return 'precision';
    return null;
  }

  private message(issue: Issue | null): string {
    if (issue === 'required') return this.messages.requiredValue;
    if (issue === 'min' || issue === 'max') return this.messages.invalidRange;
    if (issue === 'precision') return this.messages.invalidLength;
    return issue ? this.messages.invalidFormat : '';
  }

  private syncEditor(): void {
    if (!this.browser) return;
    const input = this.control()?.nativeElement;
    const value = this.displayValue();
    if (input && input.value !== value) input.value = value;
  }

  private syncNative(): void {
    if (!this.browser) return;
    const input = this.control()?.nativeElement;
    if (input) {
      input.disabled = this.isDisabled();
      input.setCustomValidity(
        this.composing()
          ? this.messages.invalidFormat
          : this.message(this.issue()),
      );
    }
    const backing = this.backing()?.nativeElement;
    if (backing) {
      const value = this.submittedValue();
      backing.disabled = this.isDisabled();
      backing.value = value ?? '';
      backing.checked = value !== null;
    }
  }
}
