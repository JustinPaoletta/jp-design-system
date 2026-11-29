import { Component, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { JpDialog } from '../dialog/dialog';
import { JpColorPicker, type JpColorPreset } from './color-picker';
import { hexToHsl, hslToHex, normalizeColorHex } from './color-value';

const gold = '#C69A54'; // jp-allow-color-literal
const blue = '#164BA0'; // jp-allow-color-literal
const green = '#00FF00'; // jp-allow-color-literal
const red = '#FF0000'; // jp-allow-color-literal
const gray = '#808080'; // jp-allow-color-literal
const black = '#000000'; // jp-allow-color-literal
const white = '#FFFFFF'; // jp-allow-color-literal

@Component({
  imports: [JpColorPicker, ReactiveFormsModule],
  template: `
    <form (submit)="onSubmit($event)">
      <jp-color-picker
        id="team-color"
        name="teamColor"
        label="Team color"
        [formControl]="color"
        [presets]="presets"
        [readonly]="readonly()"
        [required]="required()"
      />
      <button type="submit">Save uniform</button>
    </form>
  `,
})
class ReactiveHost {
  readonly color = new FormControl<string | null>(gold, { updateOn: 'blur' });
  readonly readonly = signal(false);
  readonly required = signal(false);
  readonly presets: readonly JpColorPreset[] = [
    { label: 'Infield gold', value: gold },
    { label: 'Dugout blue', value: blue.toLowerCase() },
    { label: 'Duplicate blue', value: blue },
    { label: 'Invalid', value: 'gold' },
    { label: ' ', value: green },
  ];
  readonly onSubmit = jest.fn((event: Event) => event.preventDefault());
}

@Component({
  imports: [JpColorPicker],
  template: `
    <form>
      <jp-color-picker name="teamColor" label="Team color" />
    </form>
    <form data-other></form>
  `,
})
class NativeHost {}

@Component({
  imports: [JpColorPicker, ReactiveFormsModule],
  template: `
    <form>
      <jp-color-picker
        name="teamColor"
        label="Team color"
        [formControl]="color"
      />
    </form>
  `,
})
class NonNullableHost {
  readonly color = new FormControl(gold, { nonNullable: true });
}

@Component({
  imports: [JpColorPicker, FormsModule, JpDialog],
  template: `
    <jp-dialog
      title="Uniform options"
      [open]="open()"
      (openChange)="open.set($event)"
    >
      <jp-color-picker label="Cap color" [(ngModel)]="color" />
      <jp-color-picker label="Jersey color" [ngModel]="color" />
      <button type="button" data-next>Next</button>
    </jp-dialog>
  `,
})
class DialogHost {
  readonly open = signal(true);
  color: string | null = gold;
}

const triggerSelector = 'button[aria-haspopup="dialog"]';
const panelSelector = 'jp-color-picker [role="dialog"]';

function element<T extends HTMLElement>(
  fixture: ComponentFixture<unknown>,
  selector: string,
): T {
  const target = (fixture.nativeElement as HTMLElement).querySelector<T>(
    selector,
  );
  if (!target) throw new Error(`Missing element ${selector}`);
  return target;
}

async function render(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
}

function button(
  fixture: ComponentFixture<unknown>,
  text: string,
): HTMLButtonElement {
  const buttons = element(fixture, panelSelector).querySelectorAll('button');
  const result = [...buttons].find(
    (candidate) => candidate.textContent.trim() === text,
  );
  if (!result) throw new Error(`Missing button ${text}`);
  return result;
}

function input(
  fixture: ComponentFixture<unknown>,
  value: string,
  type = 'text',
): void {
  const field = element<HTMLInputElement>(
    fixture,
    `${panelSelector} input[type="${type}"]`,
  );
  field.value = value;
  field.dispatchEvent(new Event('input', { bubbles: true }));
}

function key(target: EventTarget, value: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key: value,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
}

describe('JpColorPicker', () => {
  it('accepts six hex digits and preserves exact RGB values in the HSL conversion', () => {
    for (const hex of [gold, blue, green, gray, red, black, white]) {
      expect(normalizeColorHex(hex.toLowerCase())).toBe(hex);
      expect(hslToHex(hexToHsl(hex))).toBe(hex);
    }
    for (const value of [
      42,
      'red',
      '',
      '#abc', // jp-allow-color-literal
      '#00000000', // jp-allow-color-literal
      gold + '\n',
      ' ' + gold,
    ]) {
      expect(normalizeColorHex(value)).toBeNull();
    }
    expect(hexToHsl(gray, 120).hue).toBe(120);
    expect(hslToHex({ hue: 120, saturation: 100, lightness: 50 })).toBe(green);
  });

  it('keeps edits private, applies the canonical value once, and serializes only the applied color', async () => {
    const fixture = TestBed.createComponent(ReactiveHost);
    await render(fixture);
    const { color, onSubmit } = fixture.componentInstance;
    const values = jest.fn();
    color.valueChanges.subscribe(values);
    const trigger = element<HTMLButtonElement>(fixture, triggerSelector);
    const form = element<HTMLFormElement>(fixture, 'form');
    const hexSelector = `${panelSelector} input[type="text"]`;
    const serialized = () => [...new FormData(form).entries()];

    trigger.click();
    await render(fixture);
    expect(trigger.getAttribute('aria-controls')).toBe('team-color-panel');
    expect(element(fixture, hexSelector)).toBe(document.activeElement);
    expect(element(fixture, panelSelector).textContent).not.toContain(
      'Duplicate blue',
    );
    expect(element(fixture, panelSelector).textContent).not.toContain(
      'Invalid',
    );
    const preset = button(fixture, 'Dugout blue');
    preset.click();
    await render(fixture);
    expect(preset.getAttribute('aria-pressed')).toBe('true');
    expect(serialized()).toEqual([['teamColor', gold]]);
    expect(color.value).toBe(gold);
    expect(color.pristine).toBe(true);
    expect(color.untouched).toBe(true);
    expect(key(element(fixture, hexSelector), 'Enter').defaultPrevented).toBe(
      true,
    );
    expect(onSubmit).not.toHaveBeenCalled();

    const apply = button(fixture, 'Apply');
    input(fixture, 'wrong');
    apply.click();
    await render(fixture);
    expect(apply.disabled).toBe(true);
    expect(element(fixture, hexSelector).getAttribute('aria-invalid')).toBe(
      'true',
    );
    expect(color.valid).toBe(true);
    expect(values).not.toHaveBeenCalled();

    input(fixture, ` ${blue.toLowerCase()} `);
    await render(fixture);
    button(fixture, 'Apply').click();
    await render(fixture);
    expect(values).toHaveBeenCalledTimes(1);
    expect(values).toHaveBeenLastCalledWith(blue);
    expect(color.dirty).toBe(true);
    expect(color.touched).toBe(true);
    expect(serialized()).toEqual([['teamColor', blue]]);
    expect(trigger).toBe(document.activeElement);
    expect(trigger.textContent).toContain(blue);
    expect(trigger.getAttribute('aria-controls')).toBeNull();

    trigger.click();
    await render(fixture);
    button(fixture, 'Apply').click();
    await render(fixture);
    expect(values).toHaveBeenCalledTimes(1);
  });

  it('discards drafts on Cancel, Escape, outside pointer and outside focus', async () => {
    const fixture = TestBed.createComponent(ReactiveHost);
    await render(fixture);
    const { color } = fixture.componentInstance;
    const values = jest.fn();
    color.valueChanges.subscribe(values);
    const trigger = element<HTMLButtonElement>(fixture, triggerSelector);
    const outside = element<HTMLButtonElement>(fixture, '[type="submit"]');
    const hexSelector = `${panelSelector} input[type="text"]`;

    for (const dismiss of [
      () => button(fixture, 'Cancel').click(),
      () => trigger.click(),
      () =>
        expect(
          key(element(fixture, hexSelector), 'Escape').defaultPrevented,
        ).toBe(true),
      () => outside.dispatchEvent(new Event('pointerdown', { bubbles: true })),
      () => outside.focus(),
    ]) {
      trigger.click();
      await render(fixture);
      expect(element<HTMLInputElement>(fixture, hexSelector).value).toBe(gold);
      input(fixture, blue);
      dismiss();
      await render(fixture);
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      expect(color.value).toBe(gold);
      expect(color.pristine).toBe(true);
    }
    expect(document.activeElement).toBe(outside);
    expect(values).not.toHaveBeenCalled();
  });

  it('supports required, malformed, disabled, read-only and reset form values', async () => {
    const fixture = TestBed.createComponent(ReactiveHost);
    const { color, readonly, required } = fixture.componentInstance;
    await render(fixture);
    const trigger = element<HTMLButtonElement>(fixture, triggerSelector);
    const form = element<HTMLFormElement>(fixture, 'form');

    trigger.click();
    await render(fixture);
    input(fixture, blue);
    color.reset();
    await render(fixture);
    expect(trigger.textContent).toContain('No color selected');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(new FormData(form).has('teamColor')).toBe(false);

    required.set(true);
    await render(fixture);
    expect(color.hasError('required')).toBe(true);
    trigger.click();
    await render(fixture);
    expect(button(fixture, 'Apply').disabled).toBe(true);
    expect(element(fixture, panelSelector).textContent).toContain(
      'Enter a color or choose a preset.',
    );

    color.setValue('red');
    await render(fixture);
    expect(color.hasError('colorHex')).toBe(true);
    expect(trigger.getAttribute('aria-invalid')).toBe('true');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(new FormData(form).has('teamColor')).toBe(false);

    color.setValue(gold);
    trigger.click();
    await render(fixture);
    input(fixture, blue);
    color.disable();
    expect(new FormData(form).has('teamColor')).toBe(false);
    await render(fixture);
    expect(trigger.disabled).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(new FormData(form).has('teamColor')).toBe(false);

    color.enable();
    trigger.click();
    await render(fixture);
    readonly.set(true);
    await render(fixture);
    expect(trigger.getAttribute('aria-disabled')).toBe('true');
    trigger.click();
    await render(fixture);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(new FormData(form).getAll('teamColor')).toEqual([gold]);
    expect(color.value).toBe(gold);

    readonly.set(false);
    required.set(false);
    await render(fixture);
    trigger.click();
    await render(fixture);
    input(fixture, '');
    await render(fixture);
    button(fixture, 'Apply').click();
    await render(fixture);
    expect(color.value).toBeNull();
    expect(new FormData(form).has('teamColor')).toBe(false);
  });

  it('updates native form data before emitting a color change', async () => {
    const fixture = TestBed.createComponent(ReactiveHost);
    const { color } = fixture.componentInstance;
    color.setValue(null);
    await render(fixture);
    const form = element<HTMLFormElement>(fixture, 'form');
    const changes = jest.fn();
    color.valueChanges.subscribe((value) =>
      changes(value, new FormData(form).get('teamColor')),
    );

    for (const [draft, applied] of [
      [gold, gold],
      [blue, blue],
      ['', null],
    ]) {
      element<HTMLButtonElement>(fixture, triggerSelector).click();
      await render(fixture);
      input(fixture, draft ?? '');
      await render(fixture);
      button(fixture, 'Apply').click();
      expect(changes).toHaveBeenLastCalledWith(applied, applied);
      await render(fixture);
    }
    expect(changes).toHaveBeenCalledTimes(3);
  });

  it('discards a draft and clears the color on an uncanceled native reset', async () => {
    const fixture = TestBed.createComponent(NativeHost);
    await render(fixture);
    const form = element<HTMLFormElement>(fixture, 'form');
    const other = element<HTMLFormElement>(fixture, 'form[data-other]');
    const trigger = element<HTMLButtonElement>(fixture, triggerSelector);

    trigger.click();
    await render(fixture);
    input(fixture, gold);
    await render(fixture);
    button(fixture, 'Apply').click();
    await render(fixture);
    trigger.click();
    await render(fixture);
    input(fixture, blue);

    other.reset();
    window.addEventListener('reset', (event) => event.preventDefault(), {
      once: true,
    });
    form.reset();
    expect(new FormData(form).get('teamColor')).toBe(gold);
    await Promise.resolve();
    await render(fixture);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(new FormData(form).get('teamColor')).toBe(gold);
    expect(
      element<HTMLInputElement>(fixture, `${panelSelector} input`).value,
    ).toBe(blue);

    form.reset();
    expect(new FormData(form).has('teamColor')).toBe(false);
    await Promise.resolve();
    await render(fixture);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(new FormData(form).has('teamColor')).toBe(false);
    expect(trigger.textContent).toContain('No color selected');
  });

  it('resets a standalone Angular control from its owning native form', async () => {
    const fixture = TestBed.createComponent(ReactiveHost);
    const { color } = fixture.componentInstance;
    await render(fixture);
    const form = element<HTMLFormElement>(fixture, 'form');
    const trigger = element<HTMLButtonElement>(fixture, triggerSelector);

    trigger.click();
    await render(fixture);
    input(fixture, blue);
    form.reset();
    expect(new FormData(form).has('teamColor')).toBe(false);
    await Promise.resolve();
    await render(fixture);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(color.value).toBeNull();
    expect(new FormData(form).has('teamColor')).toBe(false);
  });

  it('submits a non-null Angular reset default immediately and keeps later writes', async () => {
    const fixture = TestBed.createComponent(NonNullableHost);
    const { color } = fixture.componentInstance;
    color.setValue(blue);
    await render(fixture);
    const form = element<HTMLFormElement>(fixture, 'form');

    window.addEventListener('reset', (event) => event.preventDefault(), {
      once: true,
    });
    form.reset();
    expect(new FormData(form).get('teamColor')).toBe(blue);
    await Promise.resolve();
    expect(color.value).toBe(blue);

    form.reset();
    expect(new FormData(form).get('teamColor')).toBe(gold);
    await Promise.resolve();
    expect(color.value).toBe(gold);

    form.reset();
    color.setValue(green);
    await Promise.resolve();
    await render(fixture);
    expect(color.value).toBe(green);
    expect(new FormData(form).get('teamColor')).toBe(green);

    window.addEventListener('reset', () => color.setValue(blue), {
      once: true,
    });
    form.reset();
    await Promise.resolve();
    expect(color.value).toBe(blue);
    expect(new FormData(form).getAll('teamColor')).toEqual([blue]);
  });

  it('handles pointer presses and native reset inside a shadow root', async () => {
    const fixture = TestBed.createComponent(NativeHost);
    const wrapper = document.createElement('div');
    document.body.append(wrapper);
    wrapper.attachShadow({ mode: 'open' }).append(fixture.nativeElement);

    try {
      await render(fixture);
      const trigger = element<HTMLButtonElement>(fixture, triggerSelector);
      const form = element<HTMLFormElement>(fixture, 'form');
      trigger.click();
      await render(fixture);
      input(fixture, blue);
      await render(fixture);
      const apply = button(fixture, 'Apply');
      apply.dispatchEvent(
        new MouseEvent('pointerdown', {
          bubbles: true,
          cancelable: true,
          composed: true,
        }),
      );
      apply.click();
      expect(new FormData(form).get('teamColor')).toBe(blue);
      await render(fixture);
      form.reset();
      expect(new FormData(form).has('teamColor')).toBe(false);
      await Promise.resolve();
      await render(fixture);
      expect(trigger.textContent).toContain('No color selected');
    } finally {
      wrapper.remove();
    }
  });

  it('ignores a queued Apply when the form has already reset or closed', async () => {
    const fixture = TestBed.createComponent(ReactiveHost);
    await render(fixture);
    const { color } = fixture.componentInstance;
    const trigger = element<HTMLButtonElement>(fixture, triggerSelector);
    trigger.click();
    await render(fixture);
    input(fixture, blue);
    await render(fixture);

    const apply = button(fixture, 'Apply');
    color.reset();
    apply.click();
    await render(fixture);
    expect(color.value).toBeNull();
    expect(color.pristine).toBe(true);
    expect(color.untouched).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    trigger.click();
    await render(fixture);
    const changes = jest.fn();
    color.valueChanges.subscribe(changes);
    button(fixture, 'Apply').click();
    await render(fixture);
    expect(changes).not.toHaveBeenCalled();

    trigger.click();
    color.reset();
    await render(fixture);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('preserves touch activation and keeps focus in the popup on mouse activation', async () => {
    const fixture = TestBed.createComponent(ReactiveHost);
    await render(fixture);
    element<HTMLButtonElement>(fixture, triggerSelector).click();
    await render(fixture);
    const hex = element(fixture, `${panelSelector} input[type="text"]`);
    const preset = button(fixture, 'Dugout blue');
    const mouseDown = { bubbles: true, cancelable: true };
    const touch = new Event('pointerdown', mouseDown);
    Object.defineProperty(touch, 'pointerType', { value: 'touch' });
    expect(preset.dispatchEvent(touch)).toBe(true);
    expect(document.activeElement).toBe(hex);
    expect(hex.dispatchEvent(new MouseEvent('mousedown', mouseDown))).toBe(
      true,
    );
    expect(preset.dispatchEvent(new MouseEvent('mousedown', mouseDown))).toBe(
      false,
    );
    expect(document.activeElement).toBe(preset);
    preset.click();
    await render(fixture);
    expect(preset.getAttribute('aria-pressed')).toBe('true');

    hex.focus();
    input(fixture, 'blue');
    await render(fixture);
    const apply = button(fixture, 'Apply');
    expect(apply.disabled).toBe(true);
    expect(apply.dispatchEvent(new MouseEvent('mousedown', mouseDown))).toBe(
      false,
    );
    expect(document.activeElement).toBe(hex);
  });

  it('keeps achromatic hue edits so saturation can make that hue visible', async () => {
    const fixture = TestBed.createComponent(ReactiveHost);
    fixture.componentInstance.color.setValue(black);
    await render(fixture);
    element<HTMLButtonElement>(fixture, triggerSelector).click();
    await render(fixture);
    input(fixture, '120', 'range');
    await render(fixture);
    const saturation = element<HTMLInputElement>(
      fixture,
      'input[type="range"][id$="-saturation"]',
    );
    const lightness = element<HTMLInputElement>(
      fixture,
      'input[type="range"][id$="-lightness"]',
    );
    const hex = element<HTMLInputElement>(
      fixture,
      `${panelSelector} input[type="text"]`,
    );
    saturation.value = '100';
    saturation.dispatchEvent(new Event('input', { bubbles: true }));
    await render(fixture);
    expect(hex.value).toBe(black);
    lightness.value = '50';
    lightness.dispatchEvent(new Event('input', { bubbles: true }));
    await render(fixture);
    expect(hex.value).toBe(green);
    expect(fixture.componentInstance.color.value).toBe(black);
  });

  it('restores focus and closes only the topmost overlay with successive Escape keys', async () => {
    const fixture = TestBed.createComponent(DialogHost);
    await render(fixture);
    const triggers = (
      fixture.nativeElement as HTMLElement
    ).querySelectorAll<HTMLButtonElement>(triggerSelector);
    expect(triggers[0].id).not.toBe(triggers[1].id);
    for (const trigger of triggers) {
      const labelIds =
        trigger.getAttribute('aria-labelledby')?.split(' ') ?? [];
      expect(labelIds).toHaveLength(2);
      for (const id of labelIds)
        expect(document.getElementById(id)).not.toBeNull();
    }
    triggers[0].click();
    await render(fixture);
    const hex = element<HTMLInputElement>(
      fixture,
      `${panelSelector} input[type="text"]`,
    );
    input(fixture, blue);
    key(hex, 'Escape');
    await render(fixture);
    expect(fixture.componentInstance.open()).toBe(true);
    expect(fixture.componentInstance.color).toBe(gold);
    expect(triggers[0]).toBe(document.activeElement);
    key(triggers[0], 'Escape');
    await render(fixture);
    expect(fixture.componentInstance.open()).toBe(false);
  });
});
