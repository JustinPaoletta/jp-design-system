import { TestBed } from '@angular/core/testing';
import { JpDrawer } from './drawer';
import { Component } from '@angular/core';
@Component({
  imports: [JpDrawer],
  template:
    '<button type="button" (click)="open=true">Open</button><form><jp-drawer title="Details" [open]="open" (openChange)="open=$event"><p>Body</p><input name="roster" value="starting"><button type="button" jpDrawerActions>Save</button></jp-drawer></form>',
})
class Host {
  open = false;
}
describe('JpDrawer', () => {
  async function mount(inputs: Record<string, unknown>) {
    await TestBed.configureTestingModule({
      imports: [JpDrawer],
    }).compileComponents();
    const fixture = TestBed.createComponent(JpDrawer);
    for (const [key, value] of Object.entries(inputs))
      fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    return fixture;
  }
  it('shares the dialog focus/dismissal contract and applies logical edge placement', async () => {
    await TestBed.configureTestingModule({
      imports: [Host],
    }).compileComponents();
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const opener = f.nativeElement.querySelector('button') as HTMLButtonElement;
    const panel = f.nativeElement.querySelector('dialog') as HTMLDialogElement;
    const form = f.nativeElement.querySelector('form') as HTMLFormElement;
    const action = panel.querySelector('[jpDrawerActions]');
    expect(action?.textContent).toBe('Save');
    expect(panel.open).toBe(false);
    expect(panel.hasAttribute('inert')).toBe(true);
    expect(new FormData(form).has('roster')).toBe(false);
    opener.focus();
    opener.click();
    f.detectChanges();
    expect(f.nativeElement.querySelector('dialog')).toBe(panel);
    expect(panel.querySelector('[jpDrawerActions]')).toBe(action);
    expect(panel.open).toBe(true);
    expect(new FormData(form).get('roster')).toBe('starting');
    expect(panel.classList.contains('jp-dialog__panel--end')).toBe(true);
    expect(panel.textContent).toContain('Save');
    panel.dispatchEvent(new Event('cancel', { cancelable: true }));
    f.detectChanges();
    expect(f.componentInstance.open).toBe(false);
    expect(panel.open).toBe(false);
    expect(panel.hasAttribute('inert')).toBe(true);
    expect(new FormData(form).has('roster')).toBe(false);
    expect(document.activeElement).toBe(opener);
  });
  it('allows start and bottom placements and forwards controlled closing', async () => {
    const f = await mount({ title: 'Details', open: true, side: 'bottom' });
    expect(
      f.nativeElement
        .querySelector('dialog')
        .classList.contains('jp-dialog__panel--bottom'),
    ).toBe(true);
    f.componentRef.setInput('side', 'start');
    f.detectChanges();
    expect(
      f.nativeElement
        .querySelector('dialog')
        .classList.contains('jp-dialog__panel--start'),
    ).toBe(true);
  });
});
