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
  output,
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
import { injectGeneratedId } from '../shared/generated-id';
import {
  type JpControlSize,
  JP_CONTROL_SIZES,
} from '../shared/primitive-types';
import {
  controlSizeToCssVar,
  createStringUnionTransform,
} from '../shared/token-maps';

const defaultLength = 6;

function resolveLength(value: number | string): number {
  const length = Number(value);
  return Number.isInteger(length) && length >= 4 && length <= 8
    ? length
    : defaultLength;
}

function digitsOnly(value: string): string {
  return value.replace(/[^0-9]/g, '');
}

@Component({
  selector: 'jp-verification-code-input',
  templateUrl: './verification-code-input.html',
  styleUrl: './verification-code-input.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'jp-input',
    '[attr.id]': 'null',
    '[class.jp-input--sm]': 'size() === "sm"',
    '[class.jp-input--lg]': 'size() === "lg"',
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => JpVerificationCodeInput),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => JpVerificationCodeInput),
      multi: true,
    },
  ],
})
export class JpVerificationCodeInput
  implements ControlValueAccessor, Validator
{
  readonly length = input(defaultLength, { transform: resolveLength });
  readonly label = input('');
  readonly hint = input('');
  readonly error = input('');
  readonly id = input('');
  readonly name = input('');
  readonly ariaLabel = input('');
  readonly ariaDescribedBy = input('');
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly size = input<JpControlSize, unknown>('md', {
    transform: createStringUnionTransform(JP_CONTROL_SIZES, 'md'),
  });
  readonly completed = output<string>();

  private readonly injector = inject(Injector);
  private readonly destruction = inject(DestroyRef);
  private readonly control = viewChild<ElementRef<HTMLInputElement>>('control');
  private readonly generatedId = injectGeneratedId(
    'jp-verification-code-input',
  );
  private readonly formDisabled = signal(false);
  private editRevision = 0;
  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;
  private validatorChanged: () => void = () => undefined;

  protected readonly value = signal('');
  protected readonly resolvedId = computed(() => this.id() || this.generatedId);
  protected readonly hintId = computed(() => `${this.resolvedId()}-hint`);
  protected readonly errorId = computed(() => `${this.resolvedId()}-error`);
  protected readonly describedBy = computed(() => {
    const local = this.error()
      ? this.errorId()
      : this.hint()
        ? this.hintId()
        : '';
    return [local, this.ariaDescribedBy()].filter(Boolean).join(' ') || null;
  });
  protected readonly isDisabled = computed(
    () => this.disabled() || this.formDisabled(),
  );
  protected readonly isInvalid = computed(
    () => this.invalid() || !!this.error(),
  );
  protected readonly pattern = computed(() => `[0-9]{${this.length()}}`);
  protected readonly controlHeight = computed(() =>
    controlSizeToCssVar(this.size()),
  );

  constructor() {
    effect(() => {
      this.length();
      this.required();
      untracked(this.validatorChanged);
    });
    afterRenderEffect((onCleanup) => {
      const root = this.control()?.nativeElement.getRootNode();
      if (!root) return;
      // Native reset bubbles within the form's root and cannot cross Shadow DOM.
      const reset = (event: Event) => this.onFormReset(event);
      root.addEventListener('reset', reset, true);
      onCleanup(() => root.removeEventListener('reset', reset, true));
    });
  }

  writeValue(value: unknown): void {
    this.editRevision++;
    this.value.set(typeof value === 'string' ? value : '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }

  registerOnValidatorChange(fn: () => void): void {
    this.validatorChanged = fn;
  }

  validate(control: AbstractControl): ValidationErrors | null {
    const value: unknown = control.value;
    if (value == null || value === '') {
      return this.required() ? { required: true } : null;
    }
    if (typeof value !== 'string' || digitsOnly(value) !== value) {
      return { verificationCodeFormat: true };
    }
    const requiredLength = this.length();
    return value.length === requiredLength
      ? null
      : {
          verificationCodeLength: {
            requiredLength,
            actualLength: value.length,
          },
        };
  }

  protected onInput(control: HTMLInputElement, event: Event): void {
    if (!(event as InputEvent).isComposing) this.commitEdit(control);
  }

  protected commitEdit(control: HTMLInputElement): void {
    if (this.isDisabled() || this.readonly()) return;

    const raw = control.value;
    const formatted = raw.replace(/[\s\u002d\u2010\u2011]/g, '');
    const validEdit = digitsOnly(formatted) === formatted;
    const value = validEdit ? formatted : this.value();
    if (validEdit) this.editRevision++;
    if (raw !== value) {
      const { selectionStart, selectionEnd, selectionDirection } = control;
      control.value = value;
      if (selectionStart !== null && selectionEnd !== null) {
        control.setSelectionRange(
          digitsOnly(raw.slice(0, selectionStart)).length,
          digitsOnly(raw.slice(0, selectionEnd)).length,
          selectionDirection ?? undefined,
        );
      }
    }

    if (value === this.value()) return;
    this.value.set(value);
    this.onChange(value);
    if (value.length === this.length()) this.completed.emit(value);
  }

  protected onBlur(): void {
    this.onTouched();
  }

  private onFormReset(event: Event): void {
    const input = this.control()?.nativeElement;
    const form = input?.form;
    if (!form || form !== event.target || event.defaultPrevented) return;
    const revision = this.editRevision;

    const synchronize = () => {
      if (
        event.defaultPrevented ||
        this.destruction.destroyed ||
        input.form !== form
      )
        return;

      const directive = this.injector.get(NgControl, null, { self: true });
      if (revision === this.editRevision) {
        if (!directive) {
          this.writeValue(input.value);
          return;
        }

        // Angular form directives reset registered controls at the form.
        if (
          directive instanceof FormControlDirective ||
          (directive instanceof NgModel &&
            (!directive.formDirective || directive.options?.standalone))
        )
          directive.control.reset();
      }

      // Preserve newer writes and restore the native field after the reset.
      if (input.value !== this.value()) input.value = this.value();
    };

    queueMicrotask(() => {
      // A browser-initiated reset can still be bubbling during a microtask.
      if (event.eventPhase === Event.NONE) synchronize();
      else setTimeout(synchronize, 0);
    });
  }
}
