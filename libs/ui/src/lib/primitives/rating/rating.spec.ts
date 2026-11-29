import {
  ChangeDetectionStrategy,
  Component,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { JpRating } from './rating';

@Component({
  imports: [JpRating, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <form>
      <jp-rating
        id="batting"
        label="Batting practice"
        [name]="name()"
        [formControl]="batting"
        [max]="max()"
        [clearable]="true"
        [readonly]="readonly()"
        [required]="required()"
        [hint]="hint()"
        [error]="error()"
      />
      <jp-rating [formControl]="fielding" ariaLabel="Fielding practice" />
      <button type="button">Next</button>
    </form>
  `,
})
class Host {
  readonly batting = new FormControl<number | null>(null);
  readonly fielding = new FormControl<number | null>(null, {
    updateOn: 'blur',
  });
  readonly name = signal('');
  readonly max = signal(5);
  readonly required = signal(false);
  readonly readonly = signal(false);
  readonly hint = signal('');
  readonly error = signal('');
}

@Component({
  imports: [JpRating, ReactiveFormsModule],
  template: `
    <form>
      <jp-rating name="native-score" clearable />
      <jp-rating name="standalone-score" [formControl]="standalone" />
    </form>
    <form [formGroup]="group">
      <jp-rating name="grouped-score" formControlName="score" />
    </form>
  `,
})
class ResetHost {
  readonly standalone = new FormControl(2, { nonNullable: true });
  readonly group = new FormGroup({
    score: new FormControl(3, { nonNullable: true }),
  });
}

@Component({
  imports: [FormsModule, JpRating],
  template: `
    <form ngNoForm>
      <jp-rating [(ngModel)]="plain" name="plain-score" />
    </form>
    <form>
      <jp-rating [(ngModel)]="registered" name="registered-score" />
      <jp-rating
        [(ngModel)]="standalone"
        [ngModelOptions]="{ standalone: true }"
        name="standalone-score"
      />
    </form>
  `,
})
class TemplateResetHost {
  plain: number | null = 2;
  registered: number | null = 3;
  standalone: number | null = 4;
}

async function mountResetHost(shadow = false) {
  TestBed.configureTestingModule({
    imports: [ResetHost],
  });
  if (shadow)
    TestBed.overrideComponent(ResetHost, {
      set: { encapsulation: ViewEncapsulation.ShadowDom },
    });
  await TestBed.compileComponents();
  const fixture = TestBed.createComponent(ResetHost);
  fixture.detectChanges();
  return fixture;
}

async function mount() {
  await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();

  const root: HTMLElement = fixture.nativeElement;
  const form = root.querySelector('form');
  if (!form) throw new Error('Rating fixture form missing');
  const [batting, fielding] = root.querySelectorAll('fieldset');
  const radios = (group = batting) =>
    Array.from(group.querySelectorAll('input'));
  const clear = () => root.querySelector<HTMLButtonElement>('jp-rating button');
  return {
    fixture,
    host: fixture.componentInstance,
    form,
    batting,
    fielding,
    radios,
    clear,
  };
}

function press(radio: HTMLInputElement, key: string) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
  });
  radio.dispatchEvent(event);
  return event.defaultPrevented;
}

describe('JpRating', () => {
  it('keeps native reset, Angular reset values and checked stars in sync', async () => {
    const fixture = await mountResetHost();
    const root: HTMLElement = fixture.nativeElement;
    const [form, groupForm] = Array.from(root.querySelectorAll('form'));
    for (const rating of root.querySelectorAll('jp-rating')) {
      rating.querySelectorAll('input')[4].click();
    }
    fixture.detectChanges();
    expect(Object.fromEntries(new FormData(form))).toEqual({
      'native-score': '5',
      'standalone-score': '5',
    });
    expect(new FormData(groupForm).get('grouped-score')).toBe('5');

    form.reset();
    groupForm.reset();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(Object.fromEntries(new FormData(form))).toEqual({
      'standalone-score': '2',
    });
    expect(new FormData(groupForm).get('grouped-score')).toBe('3');
    expect(fixture.componentInstance.standalone.value).toBe(2);
    expect(fixture.componentInstance.group.value.score).toBe(3);
    const plain = form.querySelector('jp-rating');
    expect(plain?.querySelectorAll('.filled')).toHaveLength(0);
    expect(plain?.querySelector('input')?.tabIndex).toBe(0);
    expect(plain?.querySelector('button')?.disabled).toBe(true);
  });

  it('keeps the checked state when a later native reset listener cancels it', async () => {
    const fixture = await mountResetHost();
    const root: HTMLElement = fixture.nativeElement;
    const form = root.querySelector('form');
    if (!form) throw new Error('Rating reset fixture form missing');
    for (const rating of form.querySelectorAll('jp-rating')) {
      rating.querySelectorAll('input')[4].click();
    }
    fixture.detectChanges();
    window.addEventListener('reset', (event) => event.preventDefault(), {
      once: true,
    });
    form.reset();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(Object.fromEntries(new FormData(form))).toEqual({
      'native-score': '5',
      'standalone-score': '5',
    });
    expect(fixture.componentInstance.standalone.value).toBe(5);
  });

  it('synchronizes native and Angular reset inside a shadow root', async () => {
    const fixture = await mountResetHost(true);
    const root: ShadowRoot = fixture.nativeElement.shadowRoot;
    const [form, groupForm] = Array.from(root.querySelectorAll('form'));
    for (const rating of root.querySelectorAll('jp-rating')) {
      rating.querySelectorAll('input')[4].click();
    }
    fixture.detectChanges();
    expect(new FormData(form).get('native-score')).toBe('5');

    form.addEventListener('reset', (event) => event.preventDefault(), {
      once: true,
    });
    form.reset();
    await fixture.whenStable();
    expect(new FormData(form).get('native-score')).toBe('5');

    form.reset();
    groupForm.reset();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(Object.fromEntries(new FormData(form))).toEqual({
      'standalone-score': '2',
    });
    expect(new FormData(groupForm).get('grouped-score')).toBe('3');
    expect(fixture.componentInstance.standalone.value).toBe(2);
    expect(
      form.querySelector('jp-rating')?.querySelectorAll('.filled'),
    ).toHaveLength(0);
  });

  it('keeps Angular writes and native edits made after a reset', async () => {
    const fixture = await mountResetHost();
    const root: HTMLElement = fixture.nativeElement;
    const form = root.querySelector('form');
    if (!form) throw new Error('Rating reset fixture form missing');
    const native = form.querySelector('jp-rating');
    if (!native) throw new Error('Native rating fixture missing');
    const [first, , third] = native.querySelectorAll('input');
    first.click();
    fixture.detectChanges();

    form.reset();
    fixture.componentInstance.standalone.setValue(4);
    third.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(Object.fromEntries(new FormData(form))).toEqual({
      'native-score': '3',
      'standalone-score': '4',
    });
    expect(fixture.componentInstance.standalone.value).toBe(4);
    expect(native.querySelectorAll('.filled')).toHaveLength(3);
  });

  it('resets template-driven ratings in both native and Angular forms', async () => {
    await TestBed.configureTestingModule({
      imports: [TemplateResetHost],
    }).compileComponents();
    const fixture = TestBed.createComponent(TemplateResetHost);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    const [plain, angular] = root.querySelectorAll('form');
    expect(Object.fromEntries(new FormData(plain))).toEqual({
      'plain-score': '2',
    });
    expect(Object.fromEntries(new FormData(angular))).toEqual({
      'registered-score': '3',
      'standalone-score': '4',
    });

    plain.reset();
    angular.reset();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(Array.from(new FormData(plain))).toEqual([]);
    expect(Array.from(new FormData(angular))).toEqual([]);
    expect(fixture.componentInstance.plain).toBeNull();
    expect(fixture.componentInstance.registered).toBeNull();
    expect(fixture.componentInstance.standalone).toBeNull();
  });

  it('preserves a rating reselected immediately after native reset', async () => {
    const fixture = await mountResetHost();
    const root: HTMLElement = fixture.nativeElement;
    const form = root.querySelector('form');
    const rating = form?.querySelector('jp-rating[name="standalone-score"]');
    if (!form || !rating) throw new Error('Standalone rating fixture missing');
    const control = fixture.componentInstance.standalone;
    const changes = jest.fn();
    control.setValue(4);
    control.valueChanges.subscribe(changes);
    fixture.detectChanges();
    const fourth = rating.querySelectorAll('input')[3];

    form.reset();
    expect(fourth.checked).toBe(false);
    fourth.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(new FormData(form).get('standalone-score')).toBe('4');
    expect(control.value).toBe(4);
    expect(changes).not.toHaveBeenCalled();
  });

  it('ignores a queued reset if the rating is moved to another form', async () => {
    const fixture = await mountResetHost();
    const root: HTMLElement = fixture.nativeElement;
    const [form, otherForm] = root.querySelectorAll('form');
    const rating = form.querySelector('jp-rating[name="standalone-score"]');
    if (!rating) throw new Error('Standalone rating fixture missing');
    rating.querySelectorAll('input')[3].click();
    fixture.detectChanges();

    form.reset();
    otherForm.append(rating);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.componentInstance.standalone.value).toBe(4);
    expect(rating.querySelectorAll('.filled')).toHaveLength(4);
  });

  it('ignores a queued reset when Angular destroys the rating', async () => {
    const fixture = await mountResetHost();
    const root: HTMLElement = fixture.nativeElement;
    const form = root.querySelector('form');
    if (!form) throw new Error('Rating reset fixture form missing');
    const control = fixture.componentInstance.standalone;
    control.setValue(4);
    form.reset();
    fixture.destroy();
    await Promise.resolve();

    expect(control.value).toBe(4);
  });

  it('keeps writes, resets and guarded values in sync with the rendered selection', async () => {
    const { fixture, host, batting, radios, clear } = await mount();
    const changes = jest.fn();
    host.batting.valueChanges.subscribe(changes);
    const options = radios();
    expect(options.map((radio) => radio.tabIndex)).toEqual([0, -1, -1, -1, -1]);
    expect(clear()?.disabled).toBe(true);
    expect(batting.getAttribute('aria-labelledby')).toBe('batting-label');
    expect(batting.querySelector('legend')?.textContent).toBe(
      'Batting practice',
    );
    expect(batting.id).toBe('batting');
    expect(options[0].id).toBe('batting-1');

    host.batting.setValue(3, { emitEvent: false });
    fixture.detectChanges();
    expect(options.filter((radio) => radio.checked)).toEqual([options[2]]);
    expect(options.map((radio) => radio.tabIndex)).toEqual([-1, -1, 0, -1, -1]);
    expect(batting.querySelectorAll('label.filled')).toHaveLength(3);
    expect(changes).not.toHaveBeenCalled();

    host.max.set(2);
    fixture.detectChanges();
    expect(radios().filter((radio) => radio.checked)).toHaveLength(0);
    expect(host.batting.value).toBe(3);
    host.max.set(11);
    fixture.detectChanges();
    expect(radios()).toHaveLength(10);
    expect(radios()[2].checked).toBe(true);
    host.max.set(1);
    fixture.detectChanges();
    expect(radios()).toHaveLength(2);
    host.max.set(Number.NaN);
    fixture.detectChanges();
    expect(radios()).toHaveLength(5);
    for (const invalid of [0, 2.5, Number.NaN]) {
      host.batting.setValue(invalid, { emitEvent: false });
      fixture.detectChanges();
      expect(radios().some((radio) => radio.checked)).toBe(false);
    }
    host.batting.setValue(4, { emitEvent: false });
    fixture.detectChanges();
    expect(radios()[3].checked).toBe(true);
    host.batting.reset(null, { emitEvent: false });
    fixture.detectChanges();
    expect(radios()[3].checked).toBe(false);
    expect(radios()[0].tabIndex).toBe(0);
    expect(changes).not.toHaveBeenCalled();
  });

  it('selects once, wraps keyboard navigation and restores focus when it clears', async () => {
    const { fixture, host, form, radios, clear } = await mount();
    const changes = jest.fn();
    const submitted = jest.fn();
    form.addEventListener('submit', submitted);
    host.batting.valueChanges.subscribe(changes);
    const options = radios();

    options[0].focus();
    expect(press(options[0], ' ')).toBe(false);
    options[0].click();
    fixture.detectChanges();
    options[0].click();
    expect(changes.mock.calls).toEqual([[1]]);
    expect(press(options[0], 'ArrowLeft')).toBe(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.ownerDocument.activeElement).toBe(options[4]);
    expect(host.batting.value).toBe(5);
    press(options[4], 'ArrowDown');
    fixture.detectChanges();
    expect(host.batting.value).toBe(1);
    press(options[0], 'ArrowUp');
    fixture.detectChanges();
    expect(host.batting.value).toBe(5);
    press(options[4], 'Home');
    fixture.detectChanges();
    expect(host.batting.value).toBe(1);
    press(options[0], 'End');
    fixture.detectChanges();
    expect(host.batting.value).toBe(5);
    expect(press(options[4], 'Tab')).toBe(true);
    expect(document.activeElement).toBe(clear());
    clear()?.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(document.activeElement).toBe(options[4]);

    clear()?.focus();
    clear()?.click();
    expect(new FormData(form).has(options[0].name)).toBe(false);
    fixture.detectChanges();
    expect(changes.mock.calls).toEqual([[1], [5], [1], [5], [1], [5], [null]]);
    expect(options.filter((radio) => radio.checked)).toHaveLength(0);
    expect(fixture.nativeElement.ownerDocument.activeElement).toBe(options[0]);
    expect(clear()?.disabled).toBe(true);
    expect(clear()?.type).toBe('button');
    expect(submitted).not.toHaveBeenCalled();
  });

  it('isolates generated IDs and names and writes the supplied FormData key', async () => {
    const { fixture, host, form, batting, fielding, radios } = await mount();
    host.name.set('batting-score');
    fixture.detectChanges();
    const first = radios();
    const second = radios(fielding);
    first[1].click();
    second[3].click();
    fixture.detectChanges();

    expect(first[1].checked).toBe(true);
    expect(second[3].checked).toBe(true);
    expect(second[0].name).toMatch(/^jp-rating-/);
    expect(second[0].name).not.toBe(first[0].name);
    expect(second[0].id).toMatch(/^jp-rating-/);
    expect(new Set([...first, ...second].map((radio) => radio.id)).size).toBe(
      10,
    );
    expect(fielding.getAttribute('aria-label')).toBe('Fielding practice');
    expect(new FormData(form).get('batting-score')).toBe('2');

    host.name.set('');
    fixture.detectChanges();
    expect(radios()[0].name).not.toBe(radios(fielding)[0].name);
    expect(batting.id).toBe('batting');
  });

  it('uses RTL horizontal arrows and commits the pending value when focus leaves', async () => {
    const { fixture, host, fielding, batting, radios } = await mount();
    const options = radios(fielding);
    options[0].style.direction = 'rtl';
    options[4].style.direction = 'rtl';

    options[0].focus();
    press(options[0], 'ArrowRight');
    fixture.detectChanges();
    expect(options[4].checked).toBe(true);
    expect(host.fielding.value).toBeNull();
    expect(host.fielding.touched).toBe(false);
    press(options[4], 'ArrowLeft');
    fixture.detectChanges();
    expect(options[0].checked).toBe(true);
    expect(host.fielding.value).toBeNull();

    radios(batting)[0].focus();
    fixture.detectChanges();
    expect(host.fielding.value).toBe(1);
    expect(host.fielding.touched).toBe(true);
  });

  it('enforces read-only, disabled and required states', async () => {
    const { fixture, host, form, batting, radios, clear } = await mount();
    host.name.set('batting-score');
    host.batting.setValue(3);
    host.readonly.set(true);
    fixture.detectChanges();
    const options = radios();
    expect(options[2].checked).toBe(true);
    options[4].click();
    expect(options[2].checked).toBe(true);
    (options[4].parentElement as HTMLLabelElement).click();
    options[4].dispatchEvent(new Event('change'));
    expect(press(options[2], 'ArrowDown')).toBe(true);
    expect(press(options[2], ' ')).toBe(true);
    expect(options[2].checked).toBe(true);
    expect(host.batting.value).toBe(3);
    expect(batting.getAttribute('aria-readonly')).toBe('true');
    expect(clear()?.disabled).toBe(true);
    expect(new FormData(form).get('batting-score')).toBe('3');

    host.readonly.set(false);
    host.batting.disable();
    fixture.detectChanges();
    expect(options.every((radio) => radio.disabled)).toBe(true);
    expect(clear()?.disabled).toBe(true);
    expect(new FormData(form).has('batting-score')).toBe(false);
    expect(press(options[2], 'ArrowUp')).toBe(false);
    options[0].dispatchEvent(new Event('change'));
    expect(host.batting.value).toBe(3);

    host.batting.enable();
    host.required.set(true);
    host.batting.reset();
    fixture.detectChanges();
    expect(batting.getAttribute('aria-required')).toBe('true');
    expect(form.checkValidity()).toBe(false);
    expect(host.batting.invalid).toBe(true);
    expect(clear()).toBeNull();
    options[0].click();
    fixture.detectChanges();
    expect(form.checkValidity()).toBe(true);
    expect(host.batting.valid).toBe(true);

    host.readonly.set(true);
    fixture.detectChanges();
    expect(options.every((radio) => !radio.required)).toBe(true);
    host.batting.reset();
    fixture.detectChanges();
    options[0].click();
    expect(options.some((radio) => radio.checked)).toBe(false);
    expect(host.batting.value).toBeNull();
  });

  it('links the hint or error and accepts an option label override', async () => {
    const { fixture, host, batting } = await mount();
    expect(batting.getAttribute('aria-describedby')).toBeNull();
    host.hint.set('Rate the practice session.');
    fixture.detectChanges();
    expect(batting.getAttribute('aria-describedby')).toBe('batting-hint');
    host.error.set('Select a practice rating.');
    fixture.detectChanges();
    expect(batting.getAttribute('aria-describedby')).toBe('batting-error');
    expect(batting.getAttribute('aria-invalid')).toBe('true');
    expect(
      fixture.nativeElement.querySelector('[role="alert"]').textContent,
    ).toBe('Select a practice rating.');

    const rating = TestBed.createComponent(JpRating);
    rating.componentRef.setInput('invalid', true);
    rating.componentRef.setInput('disabled', true);
    rating.componentRef.setInput(
      'optionLabel',
      (value: number) => `Score ${value}`,
    );
    rating.detectChanges();
    expect(
      rating.nativeElement
        .querySelector('fieldset')
        .getAttribute('aria-invalid'),
    ).toBe('true');
    expect(rating.nativeElement.querySelector('fieldset').disabled).toBe(true);
    expect(rating.nativeElement.querySelector('label span').textContent).toBe(
      'Score 1',
    );
  });
});
