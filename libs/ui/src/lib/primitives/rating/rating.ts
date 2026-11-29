import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  forwardRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import {
  type ControlValueAccessor,
  FormControlDirective,
  NG_VALUE_ACCESSOR,
  NgControl,
  NgModel,
} from '@angular/forms';
import { JpVisuallyHidden } from '../accessibility/accessibility';
import { JP_ICON_PATHS } from '../icon/icon';
import { injectGeneratedId } from '../shared/generated-id';
import { normalizeRatingMax } from './rating-scale';

@Component({
  selector: 'jp-rating',
  imports: [JpVisuallyHidden],
  templateUrl: './rating.html',
  styleUrl: './rating.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.id]': 'null',
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => JpRating),
      multi: true,
    },
  ],
})
export class JpRating implements ControlValueAccessor {
  readonly label = input('');
  readonly ariaLabel = input('Rating');
  readonly id = input('');
  readonly name = input('');
  readonly hint = input('');
  readonly error = input('');
  readonly max = input(5);
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly clearLabel = input('Clear rating');
  readonly optionLabel = input<(value: number) => string>((value) =>
    value === 1 ? '1 star' : `${value} stars`,
  );
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });

  private readonly generatedId = injectGeneratedId('jp-rating');
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly radios = viewChildren<ElementRef<HTMLInputElement>>('radio');
  private readonly clearButton =
    viewChild<ElementRef<HTMLButtonElement>>('clearButton');
  private readonly formDisabled = signal(false);
  private readonly modelValue = signal<number | null>(null);
  private revision = 0;
  private onChange: (value: number | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  protected readonly starPath = JP_ICON_PATHS.star;
  protected readonly groupId = computed(() => this.id() || this.generatedId);
  protected readonly radioName = computed(
    () => this.name() || this.generatedId,
  );
  protected readonly safeMax = computed(() => normalizeRatingMax(this.max()));
  protected readonly options = computed(() =>
    Array.from({ length: this.safeMax() }, (_, index) => index + 1),
  );
  protected readonly isDisabled = computed(
    () => this.disabled() || this.formDisabled(),
  );
  protected readonly isInvalid = computed(
    () => this.invalid() || Boolean(this.error()),
  );
  protected readonly descriptionId = computed(() =>
    this.error()
      ? this.groupId() + '-error'
      : this.hint()
        ? this.groupId() + '-hint'
        : null,
  );
  protected readonly value = computed(() => {
    const value = this.modelValue();
    return value !== null &&
      Number.isInteger(value) &&
      value >= 1 &&
      value <= this.safeMax()
      ? value
      : null;
  });
  protected readonly canClear = computed(
    () =>
      this.clearable() &&
      !this.required() &&
      !this.isDisabled() &&
      !this.readonly() &&
      this.value() !== null,
  );

  constructor() {
    afterRenderEffect((onCleanup) => {
      const root = this.radios()[0]?.nativeElement.getRootNode();
      if (!root) return;
      // Native reset bubbles within the form's root and cannot cross Shadow DOM.
      const reset = (event: Event) => this.onFormReset(event);
      root.addEventListener('reset', reset, true);
      onCleanup(() => root.removeEventListener('reset', reset, true));
    });
  }

  writeValue(value: number | null): void {
    this.revision++;
    this.modelValue.set(value);
    this.syncCheckedRadios();
  }

  private syncCheckedRadios(): void {
    const selected = this.value();
    for (const { nativeElement } of this.radios()) {
      nativeElement.checked = Number(nativeElement.value) === selected;
    }
  }

  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }

  protected select(value: number): void {
    if (this.isDisabled() || this.readonly()) return;
    this.revision++;
    if (this.value() === value) return;
    this.modelValue.set(value);
    this.onChange(value);
  }

  protected preventReadOnly(event: MouseEvent): void {
    if (!this.readonly()) return;
    event.preventDefault();
    const selected = this.value();
    // Native activation can uncheck the previous radio before this event.
    if (selected !== null)
      this.radios()[selected - 1].nativeElement.checked = true;
  }

  protected navigate(event: KeyboardEvent, option: number): void {
    if (this.isDisabled()) return;

    const max = this.safeMax();
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowLeft': {
        const radio = event.currentTarget as HTMLInputElement;
        const rtl =
          radio.ownerDocument.defaultView?.getComputedStyle(radio).direction ===
          'rtl';
        next = option + ((event.key === 'ArrowRight') !== rtl ? 1 : -1);
        break;
      }
      case 'ArrowDown':
        next = option + 1;
        break;
      case 'ArrowUp':
        next = option - 1;
        break;
      case 'Home':
        next = 1;
        break;
      case 'End':
        next = max;
        break;
      case ' ':
        if (this.readonly()) event.preventDefault();
        return;
      default:
        return;
    }

    event.preventDefault();
    if (this.readonly()) return;

    const radio = this.radios()[(next - 1 + max) % max].nativeElement;
    // Native activation updates checked state before the new radio receives focus.
    radio.click();
    radio.focus();
  }

  protected clear(): void {
    if (!this.canClear()) return;
    this.writeValue(null);
    this.radios()[0].nativeElement.focus();
    this.onChange(null);
  }

  protected focusClear(event: Event): void {
    const button = this.clearButton()?.nativeElement;
    if (!button || button.disabled) return;
    event.preventDefault();
    button.focus();
  }

  protected focusSelection(event: Event): void {
    event.preventDefault();
    this.radios()[(this.value() ?? 1) - 1].nativeElement.focus();
  }

  protected focusOut(event: FocusEvent): void {
    const root = event.currentTarget as HTMLElement;
    if (!root.contains(event.relatedTarget as Node | null)) this.onTouched();
  }

  private onFormReset(event: Event): void {
    const radio = this.radios()[0]?.nativeElement;
    const form = radio?.form;
    if (!form || form !== event.target) return;
    const revision = this.revision;

    const synchronize = () => {
      if (
        event.defaultPrevented ||
        this.destroyRef.destroyed ||
        this.radios()[0]?.nativeElement.form !== form
      )
        return;

      // A newer edit or Angular form write takes precedence over native reset.
      if (this.revision !== revision) {
        this.syncCheckedRadios();
        return;
      }

      const directive = this.injector.get(NgControl, null, { self: true });
      if (!directive) this.writeValue(null);
      else if (
        directive instanceof FormControlDirective ||
        (directive instanceof NgModel &&
          (!directive.formDirective || directive.options?.standalone))
      ) {
        directive.control.reset();
      } else {
        // The enclosing Angular form has already reset its registered control.
        this.syncCheckedRadios();
      }
    };
    queueMicrotask(() => {
      // A trusted reset can still be bubbling at a microtask checkpoint.
      if (event.eventPhase === Event.NONE) synchronize();
      else setTimeout(synchronize, 0);
    });
  }
}
