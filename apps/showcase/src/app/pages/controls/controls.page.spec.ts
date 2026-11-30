import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { NgForm } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ControlsPage } from './controls.page';

describe('ControlsPage preview actions', () => {
  let fixture: ComponentFixture<ControlsPage>;
  let root: HTMLElement;
  let form: NgForm;

  const defaults = {
    email: 'visitor@riverbend.example',
    notes: '',
    role: 'editor',
    subscribe: true,
  };
  const savedSchedule = {
    email: 'notes@riverbend.example',
    notes: 'Confirm the program times before the doors open.',
    role: 'admin',
    subscribe: false,
  };
  const roleLabels: Record<string, string> = {
    admin: 'Manager',
    editor: 'Program coordinator',
    viewer: 'Visitor',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ControlsPage],
    }).compileComponents();
    fixture = TestBed.createComponent(ControlsPage);
    root = fixture.nativeElement;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    form = fixture.debugElement
      .query(By.directive(NgForm))
      .injector.get(NgForm);
  });

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function enterSchedule(value: typeof defaults): Promise<void> {
    const email = root.querySelector('jp-input input') as HTMLInputElement;
    const notes = root.querySelector('textarea') as HTMLTextAreaElement;
    const role = root.querySelector(
      'jp-select [role="combobox"]',
    ) as HTMLButtonElement;
    const subscribe = root.querySelector(
      'input[type="checkbox"]',
    ) as HTMLInputElement;
    email.value = value.email;
    email.dispatchEvent(new Event('input', { bubbles: true }));
    email.dispatchEvent(new Event('blur'));
    notes.value = value.notes;
    notes.dispatchEvent(new Event('input', { bubbles: true }));
    role.click();
    await settle();
    const option = Array.from(
      root.querySelectorAll<HTMLButtonElement>('[role="option"]'),
    ).find((element) => element.textContent?.trim() === roleLabels[value.role]);
    if (!option) throw new Error(`Missing museum role ${value.role}`);
    option.click();
    subscribe.checked = value.subscribe;
    subscribe.dispatchEvent(new Event('change', { bubbles: true }));
    await settle();
  }

  function button(label: string): HTMLButtonElement {
    const match = Array.from(root.querySelectorAll('jp-button button')).find(
      (element) => element.textContent?.trim() === label,
    );
    if (!match) throw new Error(`Missing ${label} button`);
    return match as HTMLButtonElement;
  }

  async function click(label: string): Promise<void> {
    button(label).click();
    await settle();
  }

  function expectSchedule(value: typeof defaults): void {
    expect(
      (root.querySelector('jp-input input') as HTMLInputElement).value,
    ).toBe(value.email);
    expect((root.querySelector('textarea') as HTMLTextAreaElement).value).toBe(
      value.notes,
    );
    expect(
      root.querySelector('jp-select [role="combobox"]')?.textContent?.trim(),
    ).toBe(roleLabels[value.role]);
    expect(
      (root.querySelector('input[type="checkbox"]') as HTMLInputElement)
        .checked,
    ).toBe(value.subscribe);
    expect(form.value).toEqual(value);
  }

  it('saves projected fields without clearing values and cancels later edits', async () => {
    await enterSchedule(savedSchedule);
    expect(form.dirty).toBe(true);
    expect(form.touched).toBe(true);

    await click('Save');
    expectSchedule(savedSchedule);
    expect(form.pristine).toBe(true);
    expect(form.touched).toBe(true);
    expect(root.querySelector('[role="status"]')?.textContent).toContain(
      'Visit notes saved in this preview.',
    );

    await enterSchedule({
      email: 'unsaved@riverbend.example',
      notes: 'Unsaved change.',
      role: 'viewer',
      subscribe: true,
    });
    await click('Cancel');
    expectSchedule(savedSchedule);
    expect(form.pristine).toBe(true);
    expect(form.untouched).toBe(true);
    expect(root.querySelector('[role="status"]')?.textContent).toContain(
      'Changes canceled.',
    );
  });

  it('resets the draft without replacing the saved schedule or density preference', async () => {
    await enterSchedule(savedSchedule);
    await click('Save');
    (root.querySelector('[role="switch"]') as HTMLButtonElement).click();
    await settle();

    await click('Reset');
    expectSchedule(defaults);
    expect(root.querySelector('form')?.getAttribute('data-jp-density')).toBe(
      'compact',
    );
    expect(root.querySelector('[role="status"]')?.textContent).toContain(
      'Default schedule restored.',
    );

    await click('Cancel');
    expectSchedule(savedSchedule);
    expect(root.querySelector('form')?.getAttribute('data-jp-density')).toBe(
      'compact',
    );
  });

  it('removes the saved schedule, uses defaults when canceled, and allows a new save', async () => {
    await enterSchedule(savedSchedule);
    await click('Save');
    await click('Delete schedule');
    expectSchedule(defaults);
    expect(button('Delete schedule').disabled).toBe(true);
    expect(root.querySelector('[role="status"]')?.textContent).toContain(
      'Saved schedule removed from this preview.',
    );

    await enterSchedule(savedSchedule);
    await click('Cancel');
    expectSchedule(defaults);

    await enterSchedule(savedSchedule);
    await click('Save');
    expectSchedule(savedSchedule);
    expect(button('Delete schedule').disabled).toBe(false);
  });
});
