import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JpToolbar, type JpToolbarAction } from './toolbar';

const actions: readonly JpToolbarAction[] = [
  { id: 'new', label: 'New', icon: 'plus' },
  { id: 'publish', label: 'Publish', disabled: true },
  { id: 'pin', label: 'Pin', pressed: false },
  { id: 'copy', label: 'Copy', icon: 'copy' },
];

describe('JpToolbar', () => {
  let fixture: ComponentFixture<JpToolbar>;
  let root: HTMLElement;
  let available: number;
  let onResize: () => void;
  const disconnect = jest.fn();
  const selection = jest.fn();
  const originalObserver = globalThis.ResizeObserver;

  function required<T extends HTMLElement>(element: T | null, name: string): T {
    if (!element) throw new Error(`Expected ${name}`);
    return element;
  }

  const frame = () =>
    required(root.querySelector<HTMLElement>('[role=toolbar]'), 'toolbar');
  const visible = () =>
    Array.from(frame().querySelectorAll<HTMLButtonElement>(':scope > button'));
  const trigger = () =>
    root.querySelector<HTMLButtonElement>('button[aria-haspopup=menu]');
  const menu = () =>
    required(root.querySelector<HTMLElement>('[role=menu]'), 'menu');
  const menuItems = () =>
    Array.from(menu().querySelectorAll<HTMLButtonElement>('button'));
  const ids = (buttons: readonly HTMLButtonElement[]) =>
    buttons.map((button) => button.dataset['jpToolbarAction']);

  function key(button: HTMLButtonElement, key: string): void {
    button.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
  }

  function resize(width: number): void {
    available = width;
    onResize();
    fixture.detectChanges();
  }

  function inShadowRoot(check: (shadow: ShadowRoot) => void): void {
    const parent = required(root.parentElement, 'fixture parent');
    const host = document.createElement('div');
    parent.append(host);
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.append(root);
    try {
      check(shadow);
    } finally {
      parent.append(root);
      host.remove();
    }
  }

  beforeEach(async () => {
    available = 0;
    disconnect.mockReset();
    selection.mockReset();
    globalThis.ResizeObserver = class {
      constructor(private readonly callback: () => void) {}
      observe(element: HTMLElement) {
        if (element.classList.contains('jp-toolbar__size-row'))
          onResize = this.callback;
      }
      disconnect = disconnect;
    } as unknown as typeof ResizeObserver;

    const controlWidth = (element: Element) => {
      if (element.classList.contains('jp-toolbar__more')) return 90;
      return element.textContent?.trim() === 'Longer action label' ? 120 : 58;
    };
    jest
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        if (this.classList.contains('jp-toolbar'))
          return new DOMRect(0, 0, available, 36);
        if (this.classList.contains('jp-toolbar__size-row')) {
          const children = Array.from(this.children);
          return new DOMRect(
            0,
            0,
            children.reduce((width, child) => width + controlWidth(child), 0) +
              8 * (children.length - 1),
            36,
          );
        }
        return new DOMRect(0, 0, controlWidth(this), 36);
      });

    await TestBed.configureTestingModule({
      imports: [JpToolbar],
    }).compileComponents();
    fixture = TestBed.createComponent(JpToolbar);
    root = fixture.nativeElement;
    fixture.componentRef.setInput('label', 'Roster actions');
    fixture.componentRef.setInput('actions', actions);
    fixture.componentInstance.actionSelected.subscribe(selection);
    fixture.detectChanges();
  });

  afterEach(() => {
    globalThis.ResizeObserver = originalObserver;
    jest.restoreAllMocks();
  });

  it('keeps all actions in wrapping order before measurement and emits the selected ID', () => {
    expect(frame().getAttribute('aria-label')).toBe('Roster actions');
    expect(frame().classList.contains('jp-toolbar--measured')).toBe(false);
    expect(trigger()).toBeNull();
    const buttons = visible();
    expect(ids(buttons)).toEqual(['new', 'publish', 'pin', 'copy']);
    expect(buttons.map((button) => button.tabIndex)).toEqual([0, -1, -1, -1]);
    expect(buttons[2].getAttribute('aria-pressed')).toBe('false');
    expect(buttons[0].hasAttribute('aria-pressed')).toBe(false);
    buttons[1].click();
    buttons[2].click();
    expect(selection.mock.calls).toEqual([['pin']]);
  });

  it('measures a prefix, reserves space for More, and responds to label and host width changes', () => {
    resize(256);
    expect(ids(visible())).toEqual(['new', 'publish', 'pin', 'copy']);
    expect(trigger()).toBeNull();

    resize(160);
    expect(ids(visible())).toEqual(['new']);
    expect(ids(menuItems())).toEqual(['publish', 'pin', 'copy']);
    expect(
      root.querySelectorAll('button[data-jp-toolbar-action]'),
    ).toHaveLength(4);
    expect(root.querySelector('[aria-hidden=true][inert] button')).toBeNull();

    fixture.componentRef.setInput('actions', [
      { ...actions[0], label: 'Longer action label' },
      ...actions.slice(1),
    ]);
    fixture.detectChanges();
    expect(visible()).toHaveLength(0);
    expect(ids(menuItems())).toEqual(['new', 'publish', 'pin', 'copy']);
    expect(trigger()?.tabIndex).toBe(0);

    resize(400);
    expect(trigger()).toBeNull();
    expect(ids(visible())).toEqual(['new', 'publish', 'pin', 'copy']);
    fixture.destroy();
    expect(disconnect).toHaveBeenCalled();
  });

  it('moves the sole tab stop with arrows, Home, and End in both directions', () => {
    resize(300);
    const [first, , third, last] = visible();
    first.focus();
    key(first, 'ArrowRight');
    expect(document.activeElement).toBe(third);
    expect(visible().map((button) => button.tabIndex)).toEqual([-1, -1, 0, -1]);
    key(third, 'End');
    expect(document.activeElement).toBe(last);
    key(last, 'ArrowRight');
    expect(document.activeElement).toBe(first);
    frame().style.direction = 'rtl';
    key(first, 'ArrowLeft');
    expect(document.activeElement).toBe(third);
    key(third, 'Home');
    key(first, 'ArrowRight');
    expect(document.activeElement).toBe(last);
  });

  it('focuses enabled menu items and preserves pressed semantics and disclosure state', () => {
    resize(160);
    fixture.componentRef.setInput('moreLabel', 'Additional tasks');
    fixture.detectChanges();
    const more = required(trigger(), 'More button');
    more.click();
    fixture.detectChanges();
    const [disabled, pin, copy] = menuItems();
    expect(menu().getAttribute('aria-label')).toBe('Additional tasks');
    expect(more.getAttribute('aria-controls')).toBe(menu().id);
    expect(more.getAttribute('aria-expanded')).toBe('true');
    expect(pin.getAttribute('role')).toBe('menuitemcheckbox');
    expect(pin.getAttribute('aria-checked')).toBe('false');
    expect(document.activeElement).toBe(pin);
    expect(menuItems().map((button) => button.tabIndex)).toEqual([-1, -1, -1]);
    disabled.click();
    key(pin, 'ArrowDown');
    expect(document.activeElement).toBe(copy);
    key(copy, 'Escape');
    expect(document.activeElement).toBe(more);
    expect(more.getAttribute('aria-expanded')).toBe('false');

    more.click();
    fixture.detectChanges();
    pin.click();
    fixture.detectChanges();
    expect(selection.mock.calls).toEqual([['pin']]);
    expect(document.activeElement).toBe(more);
    expect(menu().hidden).toBe(true);
  });

  it('repairs focus after overflow and action updates while preserving outside focus', () => {
    resize(300);
    visible()[2].focus();
    resize(160);
    const more = required(trigger(), 'More button');
    expect(document.activeElement).toBe(more);
    more.click();
    fixture.detectChanges();
    expect(document.activeElement).toBe(menuItems()[1]);
    resize(300);
    expect(document.activeElement).toBe(visible()[2]);
    expect(trigger()).toBeNull();

    fixture.componentRef.setInput(
      'actions',
      actions.filter((action) => action.id !== 'pin'),
    );
    fixture.detectChanges();
    expect(document.activeElement).toBe(visible()[2]);
    expect(ids([document.activeElement as HTMLButtonElement])).toEqual([
      'copy',
    ]);

    const outside = document.createElement('button');
    document.body.append(outside);
    try {
      outside.focus();
      resize(160);
      expect(document.activeElement).toBe(outside);
    } finally {
      outside.remove();
    }
  });

  it('retains the toolbar focus when its last enabled action is removed', () => {
    resize(300);
    visible()[0].focus();
    fixture.componentRef.setInput('actions', []);
    fixture.detectChanges();
    expect(visible()).toHaveLength(0);
    expect(trigger()).toBeNull();
    expect(document.activeElement).toBe(frame());

    fixture.componentRef.setInput('actions', actions);
    fixture.detectChanges();
    expect(visible().map((button) => button.tabIndex)).toEqual([0, -1, -1, -1]);
  });

  it('restores focus after actions move in and out of overflow in a shadow root', () => {
    inShadowRoot((shadow) => {
      resize(300);
      visible()[2].focus();
      resize(160);
      const more = required(trigger(), 'More button');
      expect(shadow.activeElement).toBe(more);

      more.click();
      fixture.detectChanges();
      expect(shadow.activeElement).toBe(menuItems()[1]);
      resize(300);
      expect(shadow.activeElement).toBe(visible()[2]);
    });
  });

  it('accepts pointer selection and restores Escape focus inside a shadow root', () => {
    inShadowRoot((shadow) => {
      resize(160);
      const more = required(trigger(), 'More button');
      more.click();
      fixture.detectChanges();
      const item = menuItems()[1];
      item.dispatchEvent(
        new MouseEvent('pointerdown', { bubbles: true, composed: true }),
      );
      fixture.detectChanges();
      expect(menu().hidden).toBe(false);
      item.click();
      fixture.detectChanges();
      expect(selection).toHaveBeenCalledWith('pin');

      more.click();
      fixture.detectChanges();
      expect(shadow.activeElement).toBe(item);
      key(item, 'Escape');
      expect(menu().hidden).toBe(true);
      expect(shadow.activeElement).toBe(more);
    });
  });

  it('returns focus to More for native Tab navigation when leaving the menu', () => {
    resize(160);
    const more = required(trigger(), 'More button');
    more.focus();
    key(more, 'Tab');
    expect(menu().hidden).toBe(true);
    more.click();
    fixture.detectChanges();
    const pin = menuItems()[1];
    expect(document.activeElement).toBe(pin);
    key(pin, 'Tab');
    expect(menu().hidden).toBe(true);
    expect(document.activeElement).toBe(more);
  });

  it('moves focus to a newly visible enabled action when More is removed', () => {
    resize(160);
    required(trigger(), 'More button').focus();
    resize(300);
    expect(trigger()).toBeNull();
    expect(document.activeElement).toBe(visible()[2]);
    expect(visible()[2].tabIndex).toBe(0);
  });

  it('keeps modified arrow shortcuts available to the application', () => {
    resize(300);
    const [first] = visible();
    first.focus();
    const shortcut = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    first.dispatchEvent(shortcut);
    expect(shortcut.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(first);
  });

  it('remeasures on window resize when ResizeObserver is unavailable', () => {
    fixture.destroy();
    Object.defineProperty(globalThis, 'ResizeObserver', {
      configurable: true,
      writable: true,
      value: undefined,
    });
    const removeListener = jest.spyOn(window, 'removeEventListener');
    available = 300;
    fixture = TestBed.createComponent(JpToolbar);
    root = fixture.nativeElement;
    fixture.componentRef.setInput('label', 'Roster actions');
    fixture.componentRef.setInput('actions', actions);
    fixture.detectChanges();
    fixture.detectChanges();
    expect(visible()).toHaveLength(4);
    available = 160;
    window.dispatchEvent(new Event('resize'));
    fixture.detectChanges();
    expect(ids(menuItems())).toEqual(['publish', 'pin', 'copy']);
    fixture.destroy();
    expect(removeListener).toHaveBeenCalledWith('resize', expect.any(Function));
  });
});
