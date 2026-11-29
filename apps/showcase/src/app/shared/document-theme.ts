import { DestroyRef, inject, signal, type Signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import {
  isThemeMode,
  JP_DEFAULT_THEME,
  JP_THEME_ATTRIBUTE,
  type JpThemeMode,
} from '@jp-design-system/tokens';

/** Keep Showcase appearance controls in sync with the document. */
export function injectDocumentTheme(): {
  mode: Signal<JpThemeMode>;
  accent: Signal<string>;
  density: Signal<string>;
  setMode: (mode: JpThemeMode) => void;
} {
  const root = inject(DOCUMENT).documentElement;
  const readMode = () => {
    const value = root.getAttribute(JP_THEME_ATTRIBUTE);
    return value && isThemeMode(value) ? value : JP_DEFAULT_THEME;
  };
  const readAccent = () => root.getAttribute('data-jp-accent') ?? 'gold';
  const readDensity = () => root.getAttribute('data-jp-density') ?? 'default';
  const mode = signal(readMode());
  const accent = signal(readAccent());
  const density = signal(readDensity());
  const destroyRef = inject(DestroyRef);

  const observer = new MutationObserver(() => {
    mode.set(readMode());
    accent.set(readAccent());
    density.set(readDensity());
  });

  observer.observe(root, {
    attributes: true,
    attributeFilter: [JP_THEME_ATTRIBUTE, 'data-jp-accent', 'data-jp-density'],
  });

  destroyRef.onDestroy(() => observer.disconnect());

  return {
    mode: mode.asReadonly(),
    accent: accent.asReadonly(),
    density: density.asReadonly(),
    setMode: (mode) => root.setAttribute(JP_THEME_ATTRIBUTE, mode),
  };
}
