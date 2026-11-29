import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { registerOverlay } from '../shared/overlay-manager';
import { JpTeachingCallout } from './teaching-callout';

@Component({
  imports: [JpTeachingCallout],
  template: `
    <button type="button" id="callout-starter">Start</button>
    <div id="callout-anchor">Target</div>
    <div id="callout-second">Second target</div>
    <jp-teaching-callout
      [open]="open()"
      [targetId]="targetId()"
      [visitId]="visitId()"
      [opener]="opener()"
      title="Review the roster"
      dismissLabel="Close the tip"
      (openChange)="changes.push($event)"
    >
      <button type="button" (click)="actions = actions + 1">Open roster</button>
    </jp-teaching-callout>
  `,
})
class Host {
  readonly open = signal(false);
  readonly targetId = signal('callout-anchor');
  readonly visitId = signal<string | undefined>(undefined);
  readonly opener = signal<HTMLElement | null>(null);
  changes: boolean[] = [];
  actions = 0;
}

describe('JpTeachingCallout', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let content: HTMLElement;
  let target: HTMLElement;
  let starter: HTMLButtonElement;

  function select<T extends HTMLElement = HTMLElement>(
    selector: string,
    root = content,
  ): T {
    const element = root.querySelector<T>(selector);
    if (!element) throw new Error(`Missing test element: ${selector}`);
    return element;
  }

  async function refresh(): Promise<void> {
    await fixture.whenStable();
  }

  function pressEscape(): KeyboardEvent {
    const event = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(event);
    return event;
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.detectChanges();
    content = fixture.nativeElement as HTMLElement;
    target = select('#callout-anchor');
    starter = select<HTMLButtonElement>('#callout-starter');
    jest
      .spyOn(target, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(18, 45, 80, 24));
    jest
      .spyOn(select('#callout-second'), 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(72, 85, 80, 24));
  });

  it('renders its closed projected content in a hidden, inert and disabled shell', () => {
    const panel = select('section');
    expect(panel.hidden).toBe(true);
    expect(panel.hasAttribute('inert')).toBe(true);
    expect(panel.querySelector('fieldset')?.disabled).toBe(true);
    expect(panel.textContent).toContain('Open roster');
    expect(pressEscape().defaultPrevented).toBe(false);
    expect(host.changes).toEqual([]);
  });

  it('uses the exact target ID and dismisses only when it owns Escape', async () => {
    target.id = 'callout:slot[0]';
    host.targetId.set(target.id);
    starter.focus();
    host.open.set(true);
    await refresh();

    const panel = select('section[role="dialog"]');
    expect(panel.hidden).toBe(false);
    expect(panel.hasAttribute('aria-modal')).toBe(false);
    const title = select('h2', panel);
    expect(panel.getAttribute('aria-labelledby')).toBe(title.id);
    expect(document.activeElement).toBe(title);
    expect(panel.style.left).toBe('18px');

    const unregister = registerOverlay({}, document);
    try {
      expect(pressEscape().defaultPrevented).toBe(false);
      expect(host.changes).toEqual([]);
    } finally {
      unregister();
    }

    expect(pressEscape().defaultPrevented).toBe(true);
    expect(host.changes).toEqual([false]);
    expect(panel.hidden).toBe(false);
    host.open.set(false);
    await refresh();
    expect(document.activeElement).toBe(starter);
  });

  it('switches to a dialog when the target is removed and keeps the fallback for the visit', async () => {
    host.open.set(true);
    host.visitId.set('same-step');
    host.opener.set(starter);
    await refresh();

    target.remove();
    await Promise.resolve();
    await refresh();
    const modal = select<HTMLDialogElement>('dialog[open]');
    expect(modal.getAttribute('aria-modal')).toBe('true');
    const action = select<HTMLButtonElement>(
      '.jp-teaching-callout__body button',
      modal,
    );
    action.click();
    await refresh();
    expect(host.actions).toBe(1);

    host.targetId.set('callout-second');
    await refresh();
    expect(content.querySelector('dialog[open]')).toBe(modal);
    host.visitId.set('new-step');
    await refresh();
    expect(content.querySelector('dialog')).toBeNull();
    expect(select('section').style.left).toBe('72px');
    expect(document.documentElement.style.overflow).toBe('');
    expect(document.activeElement).toBe(content.querySelector('h2'));

    select<HTMLButtonElement>('button[aria-label="Close the tip"]').click();
    expect(host.changes).toEqual([false]);
    host.open.set(false);
    await refresh();
    expect(document.activeElement).toBe(starter);
  });

  it('moves focus through the anchored controls and leaves Tab native at the edges', async () => {
    host.open.set(true);
    await refresh();
    const panel = select('section[role="dialog"]');
    const close = select<HTMLButtonElement>(
      'button[aria-label="Close the tip"]',
      panel,
    );
    const action = select<HTMLButtonElement>(
      '.jp-teaching-callout__body button',
      panel,
    );

    function tab(from: HTMLElement, shiftKey = false, altKey = false): boolean {
      const event = new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey,
        altKey,
        bubbles: true,
        cancelable: true,
      });
      from.dispatchEvent(event);
      return event.defaultPrevented;
    }

    expect(tab(select('h2', panel), false, true)).toBe(false);
    expect(tab(select('h2', panel))).toBe(true);
    expect(document.activeElement).toBe(close);
    expect(tab(close, true)).toBe(false);
    expect(tab(close)).toBe(true);
    expect(document.activeElement).toBe(action);
    expect(tab(action)).toBe(false);
    expect(tab(action, true)).toBe(true);
    expect(document.activeElement).toBe(close);
  });

  it('moves with a controlled target change and falls back when an ID becomes ambiguous', async () => {
    host.open.set(true);
    host.visitId.set('same-step');
    await refresh();
    host.targetId.set('callout-second');
    await refresh();
    expect(select('section').style.left).toBe('72px');

    const duplicate = document.createElement('div');
    duplicate.id = host.targetId();
    content.append(duplicate);
    await Promise.resolve();
    await refresh();
    expect(content.querySelector('dialog[open]')).not.toBeNull();
    duplicate.remove();
    await Promise.resolve();
    await refresh();
    expect(content.querySelector('dialog[open]')).not.toBeNull();

    expect(pressEscape().defaultPrevented).toBe(true);
    expect(host.changes).toEqual([false]);
    host.open.set(false);
    await refresh();
    host.open.set(true);
    await refresh();
    expect(content.querySelector('section[role="dialog"]')).not.toBeNull();
  });

  it('uses modal focus containment when the initial target is offscreen and leaves disabled starters alone', async () => {
    jest
      .mocked(target.getBoundingClientRect)
      .mockReturnValue(new DOMRect(10, 5000, 40, 20));
    host.open.set(true);
    host.opener.set(starter);
    await refresh();
    const modal = select<HTMLDialogElement>('dialog[open]');
    const close = select<HTMLButtonElement>(
      'button[aria-label="Close the tip"]',
      modal,
    );
    expect(document.activeElement).toBe(close);
    const action = select<HTMLButtonElement>(
      '.jp-teaching-callout__body button',
      modal,
    );
    close.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(document.activeElement).toBe(action);
    const focus = jest.spyOn(starter, 'focus');
    starter.disabled = true;
    host.open.set(false);
    await refresh();
    expect(focus).not.toHaveBeenCalled();
  });
});
