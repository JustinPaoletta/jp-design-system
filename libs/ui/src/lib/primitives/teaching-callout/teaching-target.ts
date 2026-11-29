type BrowserWindow = Window & typeof globalThis;

function hasVisibleArea(bounds: DOMRectReadOnly, win: Window): boolean {
  const viewport = win.visualViewport;
  const left = viewport?.offsetLeft ?? 0;
  const top = viewport?.offsetTop ?? 0;
  const right = left + (viewport?.width ?? win.innerWidth);
  const bottom = top + (viewport?.height ?? win.innerHeight);
  return (
    Math.max(bounds.left, left) < Math.min(bounds.right, right) &&
    Math.max(bounds.top, top) < Math.min(bounds.bottom, bottom)
  );
}

/** Follow the exact document ID until the target stops being usable. */
export function watchTeachingTarget(
  doc: Document,
  win: BrowserWindow,
  id: string,
  publish: (target: HTMLElement | null) => void,
): () => void {
  let target: HTMLElement | null = null;
  let stopped = false;

  const intersection =
    typeof win.IntersectionObserver === 'function'
      ? new win.IntersectionObserver(
          (entries) => {
            const entry = entries.find((item) => item.target === target);
            if (stopped || !entry || !target) return;
            if (hasVisibleArea(entry.intersectionRect, win)) publish(target);
            else fallback();
          },
          // An edge contact can be intersecting with zero visible area.
          { threshold: [0, Number.EPSILON] },
        )
      : undefined;
  const mutations = new win.MutationObserver((records) => {
    if (
      records.some(
        (record) =>
          record.type === 'childList' ||
          record.attributeName === 'id' ||
          record.target.contains(target),
      )
    )
      refresh();
  });
  const motionEvents = [
    'transitionend',
    'transitioncancel',
    'animationend',
    'animationcancel',
  ];
  const onMotionEnd = (event: Event) => {
    if (event.target instanceof win.Element && event.target.contains(target)) {
      refresh();
    }
  };

  function stop(): void {
    if (stopped) return;
    stopped = true;
    intersection?.disconnect();
    mutations.disconnect();
    for (const event of motionEvents)
      doc.removeEventListener(event, onMotionEnd, true);
    win.removeEventListener('resize', refresh);
    win.visualViewport?.removeEventListener('resize', refresh);
    win.visualViewport?.removeEventListener('scroll', refresh);
  }

  function fallback(): void {
    stop();
    publish(null);
  }

  function refresh(): void {
    if (stopped) return;
    const candidate = doc.getElementById(id);
    if (
      !(candidate instanceof win.HTMLElement) ||
      candidate.closest('[hidden], [inert], [aria-hidden="true"]') ||
      !hasVisibleArea(candidate.getBoundingClientRect(), win) ||
      [...doc.querySelectorAll('[id]')].some(
        (element) => element !== candidate && element.id === id,
      )
    ) {
      fallback();
      return;
    }
    const style = win.getComputedStyle(candidate);
    if (
      style.visibility === 'hidden' ||
      style.visibility === 'collapse' ||
      style.opacity === '0'
    ) {
      fallback();
      return;
    }
    // Opacity is composited across ancestors but is not inherited.
    for (
      let ancestor = candidate.parentElement;
      ancestor;
      ancestor = ancestor.parentElement
    ) {
      if (win.getComputedStyle(ancestor).opacity === '0') {
        fallback();
        return;
      }
    }
    if (target === candidate) return;
    target = candidate;
    if (intersection) {
      intersection.disconnect();
      intersection.observe(target);
    } else publish(target);
  }

  mutations.observe(doc.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['id', 'class', 'style', 'hidden', 'inert', 'aria-hidden'],
  });
  for (const event of motionEvents)
    doc.addEventListener(event, onMotionEnd, true);
  win.addEventListener('resize', refresh);
  win.visualViewport?.addEventListener('resize', refresh);
  win.visualViewport?.addEventListener('scroll', refresh);
  refresh();
  return stop;
}
