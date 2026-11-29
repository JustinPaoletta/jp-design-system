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
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import {
  type AbstractControl,
  type ControlValueAccessor,
  FormControlDirective,
  FormsModule,
  NgControl,
  NgModel,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  type ValidationErrors,
  type Validator,
} from '@angular/forms';
import { JpButton } from '../button/button';
import { injectGeneratedId } from '../shared/generated-id';
import {
  claimOverlayEvent,
  positionOverlay,
  registerOverlay,
} from '../shared/overlay-manager';
import { JpSlider } from '../slider/slider';
import {
  type HslColor,
  hexToHsl,
  hslToHex,
  normalizeColorHex,
} from './color-value';

export interface JpColorPreset {
  readonly label: string;
  readonly value: string;
}

export interface JpColorPickerLabels {
  readonly empty: string;
  readonly hex: string;
  readonly formatHint: string;
  readonly invalidHex: string;
  readonly requiredColor: string;
  readonly presets: string;
  readonly hue: string;
  readonly saturation: string;
  readonly lightness: string;
  readonly apply: string;
  readonly cancel: string;
}

const defaultLabels: JpColorPickerLabels = {
  empty: 'No color selected',
  hex: 'Hex color',
  formatHint: 'Enter a number sign followed by six hexadecimal digits.',
  invalidHex: 'Enter a valid hex color, such as #1A2B3C.', // jp-allow-color-literal
  requiredColor: 'Enter a color or choose a preset.',
  presets: 'Presets',
  hue: 'Hue',
  saturation: 'Saturation',
  lightness: 'Lightness',
  apply: 'Apply',
  cancel: 'Cancel',
};

const initialHsl: HslColor = { hue: 0, saturation: 100, lightness: 50 };
const standaloneModel = { standalone: true };

@Component({
  selector: 'jp-color-picker',
  imports: [FormsModule, JpButton, JpSlider],
  templateUrl: './color-picker.html',
  styleUrl: './color-picker.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => JpColorPicker),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => JpColorPicker),
      multi: true,
    },
  ],
  host: {
    '[attr.id]': 'null',
    '(focusout)': 'onFocusout($event)',
    '(document:keydown)': 'onDocumentKeydown($event)',
    '(document:pointerdown)': 'onDocumentPointerdown($event)',
    '(document:reset)': 'onFormReset($event)',
  },
})
export class JpColorPicker implements ControlValueAccessor, Validator {
  readonly label = input.required<string>();
  readonly id = input('');
  readonly name = input('');
  readonly hint = input('');
  readonly error = input('');
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly presets = input<readonly JpColorPreset[]>([]);
  readonly labels = input<Partial<JpColorPickerLabels>>({});

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly generatedId = injectGeneratedId('jp-color-picker');
  private readonly trigger =
    viewChild<ElementRef<HTMLButtonElement>>('trigger');
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly hex = viewChild<ElementRef<HTMLInputElement>>('hex');
  private readonly backing = viewChild<ElementRef<HTMLInputElement>>('backing');
  private readonly committed = signal<unknown>(null);
  private readonly formDisabled = signal(false);
  private readonly open = signal(false);
  private readonly channels = signal(initialHsl);
  private cleanupOverlay?: () => void;
  private onChange: (value: string | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;
  private onValidatorChange: () => void = () => undefined;

  protected readonly resolvedId = computed(() => this.id() || this.generatedId);
  protected readonly text = computed(() => ({
    ...defaultLabels,
    ...this.labels(),
  }));
  protected readonly isDisabled = computed(
    () => this.disabled() || this.formDisabled(),
  );
  protected readonly isOpen = computed(
    () => this.open() && !this.isDisabled() && !this.readonly(),
  );
  protected readonly appliedHex = computed(() =>
    normalizeColorHex(this.committed()),
  );
  protected readonly fieldError = computed(
    () =>
      this.error() ||
      (this.committed() !== null && !this.appliedHex()
        ? this.text().invalidHex
        : ''),
  );
  protected readonly draft = signal('');
  protected readonly draftHex = computed(() =>
    normalizeColorHex(this.draft().trim()),
  );
  protected readonly draftError = computed(() => {
    if (this.draftHex()) return '';
    if (this.draft().trim()) return this.text().invalidHex;
    return this.required() ? this.text().requiredColor : '';
  });
  protected readonly availablePresets = computed(() => {
    const colors = new Map<string, JpColorPreset>();
    for (const preset of this.presets()) {
      const value = normalizeColorHex(preset.value);
      if (value && preset.label.trim() && !colors.has(value)) {
        colors.set(value, { label: preset.label, value });
      }
    }
    return [...colors.values()];
  });
  protected readonly ranges = computed(() => {
    const { hue, saturation, lightness } = this.channels();
    const labels = this.text();
    return [
      {
        key: 'hue',
        label: labels.hue,
        value: hue,
        max: 359,
        valueText: this.degrees,
      },
      {
        key: 'saturation',
        label: labels.saturation,
        value: saturation,
        max: 100,
        valueText: this.percent,
      },
      {
        key: 'lightness',
        label: labels.lightness,
        value: lightness,
        max: 100,
        valueText: this.percent,
      },
    ] as const;
  });
  protected readonly draftModel = standaloneModel;
  private readonly degrees = (value: number) => `${value}°`;
  private readonly percent = (value: number) => `${value}%`;

  constructor() {
    this.destroyRef.onDestroy(() => this.cleanupOverlay?.());
    effect(() => {
      const unavailable = this.isDisabled() || this.readonly();
      if (unavailable) untracked(() => this.close());
    });
    effect(() => {
      this.required();
      untracked(() => this.onValidatorChange());
    });
    afterRenderEffect(() => {
      const panel = this.panel()?.nativeElement;
      const trigger = this.trigger()?.nativeElement;
      if (!this.isOpen() || !panel || !trigger || this.cleanupOverlay) return;

      const unregister = registerOverlay(this, panel.ownerDocument);
      const stopPositioning = positionOverlay(panel, trigger);
      this.cleanupOverlay = () => {
        stopPositioning();
        unregister();
      };
      this.hex()?.nativeElement.focus({ preventScroll: true });
    });
  }

  writeValue(value: unknown): void {
    this.close();
    this.committed.set(value ?? null);
    this.syncNative();
  }

  registerOnChange(fn: (value: string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
    if (disabled) this.close();
    this.syncNative();
  }

  validate(control: AbstractControl): ValidationErrors | null {
    if (control.value == null)
      return this.required() ? { required: true } : null;
    return normalizeColorHex(control.value) ? null : { colorHex: true };
  }

  protected toggle(): void {
    if (this.isDisabled() || this.readonly()) return;
    if (this.isOpen()) {
      this.close(true);
      return;
    }
    const value = this.appliedHex();
    this.draft.set(value ?? '');
    this.channels.set(value ? hexToHsl(value) : initialHsl);
    this.open.set(true);
  }

  protected editHex(value: string): void {
    this.draft.set(value);
    const valid = this.draftHex();
    if (valid) this.channels.set(hexToHsl(valid, this.channels().hue));
  }

  protected editChannel(channel: keyof HslColor, value: number | null): void {
    if (value === null) return;
    this.channels.update((channels) => ({ ...channels, [channel]: value }));
    this.draft.set(hslToHex(this.channels()));
  }

  protected apply(): void {
    if (!this.isOpen() || this.draftError()) return;
    const value = this.draftHex();
    const current = this.appliedHex() ?? this.committed();
    this.close(true);
    if (value !== current) {
      this.committed.set(value);
      // Subscribers can read FormData before Angular renders the new value.
      this.syncNative();
      this.onChange(value);
    }
    this.onTouched();
  }

  protected close(restoreFocus = false): void {
    if (!this.open()) return;
    this.open.set(false);
    if (restoreFocus && !this.isDisabled()) {
      this.trigger()?.nativeElement.focus({ preventScroll: true });
    }
    this.cleanupOverlay?.();
    this.cleanupOverlay = undefined;
  }

  protected onHexKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.isComposing) event.preventDefault();
  }

  protected onDocumentKeydown(event: KeyboardEvent): void {
    if (
      event.key === 'Escape' &&
      this.isOpen() &&
      claimOverlayEvent(this, event, this.host.nativeElement.ownerDocument)
    ) {
      event.preventDefault();
      event.stopPropagation();
      this.close(true);
    }
  }

  protected onDocumentPointerdown(event: PointerEvent): void {
    const host = this.host.nativeElement;
    if (
      this.isOpen() &&
      event.target instanceof Node &&
      !host.contains(event.target) &&
      claimOverlayEvent(this, event, host.ownerDocument)
    ) {
      this.close();
      this.onTouched();
    }
  }

  protected onFocusout(event: FocusEvent): void {
    // WebKit can report a null related target when a pointer presses a button.
    if (
      !this.isDisabled() &&
      event.relatedTarget instanceof Node &&
      !this.host.nativeElement.contains(event.relatedTarget)
    ) {
      this.close();
      this.onTouched();
    }
  }

  protected onFormReset(event: Event): void {
    const form = this.backing()?.nativeElement.form;
    if (!form || event.target !== form) return;

    const synchronize = () => {
      if (
        event.defaultPrevented ||
        this.destroyRef.destroyed ||
        this.backing()?.nativeElement.form !== form
      )
        return;

      const directive = this.injector.get(NgControl, null, { self: true });
      // FormGroupDirective and NgForm already reset their registered controls.
      if (!directive) this.writeValue(null);
      else if (
        directive instanceof FormControlDirective ||
        (directive instanceof NgModel &&
          (!directive.formDirective || directive.options?.standalone))
      )
        directive.control.reset();
    };
    queueMicrotask(() => {
      // A trusted reset can still be bubbling at a microtask checkpoint.
      if (event.eventPhase === Event.NONE) synchronize();
      else setTimeout(synchronize, 0);
    });
  }

  private syncNative(): void {
    if (!this.browser) return;
    const backing = this.backing()?.nativeElement;
    if (backing) {
      const value = this.appliedHex();
      backing.value = value ?? '';
      backing.disabled = this.isDisabled() || value === null;
    }
  }

  protected onPanelPointerdown(event: MouseEvent): void {
    const button =
      event.target instanceof Element ? event.target.closest('button') : null;
    if (!button || ('pointerType' in event && event.pointerType === 'touch'))
      return;
    // Keep focus in the panel when Safari activates a button by pointer.
    event.preventDefault();
    if (!button.disabled) button.focus({ preventScroll: true });
  }
}
