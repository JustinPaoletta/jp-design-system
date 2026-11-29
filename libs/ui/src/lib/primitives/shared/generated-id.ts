import { isPlatformBrowser } from '@angular/common';
import {
  APP_ID,
  ElementRef,
  InjectionToken,
  PLATFORM_ID,
  Renderer2,
  inject,
} from '@angular/core';

const hostAttribute = 'data-jp-ssr-id';
const idScope = new InjectionToken('JP generated IDs', {
  providedIn: 'root',
  factory: () => {
    const app = encodeURIComponent(inject(APP_ID));
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    let next = 0;
    return {
      app,
      browser,
      allocate: (prefix: string) =>
        `${prefix}-${app}-${browser ? 'c' : 's'}-${++next}`,
    };
  },
});

export function injectGeneratedId(prefix: string): string {
  const scope = inject(idScope);
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  if (scope.browser) {
    // Angular locates the existing host before instantiating its component.
    // A selector or hydration order cannot identify repeated instances.
    const rendered = host.getAttribute(hostAttribute);
    if (rendered?.startsWith(`${prefix}-${scope.app}-s-`)) return rendered;
    return scope.allocate(prefix);
  }

  const id = scope.allocate(prefix);
  inject(Renderer2).setAttribute(host, hostAttribute, id);
  return id;
}
