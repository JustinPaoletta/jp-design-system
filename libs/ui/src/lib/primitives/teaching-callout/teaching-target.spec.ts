import { watchTeachingTarget } from './teaching-target';

describe('watchTeachingTarget', () => {
  let anchor: HTMLElement;
  let container: HTMLElement;
  let stop: () => void;
  let callback: IntersectionObserverCallback;
  const observe = jest.fn();
  const disconnect = jest.fn();
  const originalIntersection = window.IntersectionObserver;
  const originalViewport = Object.getOwnPropertyDescriptor(
    window,
    'visualViewport',
  );

  beforeEach(() => {
    observe.mockClear();
    disconnect.mockClear();
    window.IntersectionObserver = jest.fn(
      (listener: IntersectionObserverCallback) => {
        callback = listener;
        return { observe, disconnect };
      },
    ) as unknown as typeof IntersectionObserver;
    anchor = document.createElement('button');
    anchor.id = 'unique-anchor';
    container = document.createElement('div');
    container.append(anchor);
    document.body.append(container);
    jest
      .spyOn(anchor, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(30, 40, 50, 30));
  });

  afterEach(() => {
    stop?.();
    container.remove();
    window.IntersectionObserver = originalIntersection;
    if (originalViewport)
      Object.defineProperty(window, 'visualViewport', originalViewport);
    else Reflect.deleteProperty(window, 'visualViewport');
  });

  function deliver(target: Element, rect: DOMRect): void {
    callback(
      [{ target, intersectionRect: rect } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    );
  }

  it('waits for intersection, excludes clipped targets and discards callbacks after teardown', () => {
    const publish = jest.fn();
    stop = watchTeachingTarget(document, window, anchor.id, publish);
    expect(observe).toHaveBeenCalledWith(anchor);
    expect(publish).not.toHaveBeenCalled();
    deliver(document.body, new DOMRect(30, 40, 50, 30));
    expect(publish).not.toHaveBeenCalled();
    deliver(anchor, new DOMRect(30, 40, 50, 30));
    expect(publish).toHaveBeenLastCalledWith(anchor);
    deliver(anchor, new DOMRect(30, 40, 0, 30));
    expect(publish).toHaveBeenLastCalledWith(null);
    deliver(anchor, new DOMRect(30, 40, 50, 30));
    expect(publish).toHaveBeenCalledTimes(2);
    expect(disconnect).toHaveBeenCalled();
  });

  it('observes a replacement with the same exact ID and ignores a stale intersection', async () => {
    const publish = jest.fn();
    stop = watchTeachingTarget(document, window, anchor.id, publish);
    const old = anchor;
    anchor = old.cloneNode() as HTMLElement;
    jest
      .spyOn(anchor, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(40, 60, 20, 20));
    old.replaceWith(anchor);
    await Promise.resolve();
    expect(observe).toHaveBeenLastCalledWith(anchor);
    deliver(old, new DOMRect(30, 40, 50, 30));
    expect(publish).not.toHaveBeenCalled();
    deliver(anchor, new DOMRect(40, 60, 20, 20));
    expect(publish).toHaveBeenCalledWith(anchor);
  });

  it('uses the visual viewport and falls back when a pan leaves the target outside it', () => {
    const viewport = Object.assign(new EventTarget(), {
      width: 100,
      height: 100,
      offsetLeft: 0,
      offsetTop: 0,
    });
    Object.defineProperty(window, 'visualViewport', {
      configurable: true,
      value: viewport,
    });
    const publish = jest.fn();
    stop = watchTeachingTarget(document, window, anchor.id, publish);
    deliver(anchor, new DOMRect(30, 40, 50, 30));
    viewport.offsetTop = 140;
    viewport.dispatchEvent(new Event('scroll'));
    expect(publish.mock.calls).toEqual([[anchor], [null]]);
  });

  it('rejects a target inside a transparent ancestor', () => {
    container.style.opacity = '0';

    const publish = jest.fn();
    stop = watchTeachingTarget(document, window, anchor.id, publish);
    expect(publish).toHaveBeenCalledWith(null);
    expect(observe).not.toHaveBeenCalled();
  });

  it('falls back when an ancestor becomes transparent while the target is open', async () => {
    const publish = jest.fn();
    stop = watchTeachingTarget(document, window, anchor.id, publish);
    deliver(anchor, new DOMRect(30, 40, 50, 30));

    container.style.opacity = '0';
    await Promise.resolve();

    expect(publish.mock.calls).toEqual([[anchor], [null]]);
  });

  it('checks the final opacity of an ancestor when its transition ends', () => {
    const publish = jest.fn();
    stop = watchTeachingTarget(document, window, anchor.id, publish);
    deliver(anchor, new DOMRect(30, 40, 50, 30));

    container.style.opacity = '0';
    container.dispatchEvent(new Event('transitionend', { bubbles: true }));

    expect(publish.mock.calls).toEqual([[anchor], [null]]);
  });

  it.each([
    'hidden',
    'inert',
    'aria-hidden',
    'visibility:hidden',
    'visibility:collapse',
    'opacity:0',
  ])('rejects a target hidden by %s', (condition) => {
    if (condition.includes(':')) anchor.style.cssText = condition;
    else anchor.setAttribute(condition, 'true');

    const publish = jest.fn();
    stop = watchTeachingTarget(document, window, anchor.id, publish);
    expect(publish).toHaveBeenCalledWith(null);
    expect(observe).not.toHaveBeenCalled();
  });
});
