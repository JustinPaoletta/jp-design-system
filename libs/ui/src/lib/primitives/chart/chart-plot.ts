import {
  afterNextRender,
  afterRenderEffect,
  DestroyRef,
  ElementRef,
  inject,
  type Signal,
  signal,
} from '@angular/core';
import type { Chart, ChartConfiguration, DefaultDataPoint } from 'chart.js';

type ChartType = 'bar' | 'line' | 'doughnut' | 'scatter';
export type ChartColor = (name: string) => string;
export const CHART_POINT_STYLES = [
  'circle',
  'rect',
  'triangle',
  'rectRot',
] as const;

export function injectChartPlot<T extends ChartType, D = DefaultDataPoint<T>>(
  canvas: Signal<ElementRef<HTMLCanvasElement> | undefined>,
  configure: (color: ChartColor) => ChartConfiguration<T, D>,
) {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const destroyRef = inject(DestroyRef);
  const engineError = signal(false);
  const rendered = signal(false);
  const forcedColors = signal(false);
  const revision = signal(0);
  const invalidate = () => revision.update((value) => value + 1);
  let generation = 0;
  let chart: Chart<T, D> | undefined;

  destroyRef.onDestroy(() => {
    generation++;
    chart?.destroy();
  });
  afterNextRender(() => {
    const win = host.ownerDocument.defaultView;
    if (!win) return;
    const observer = new win.MutationObserver(invalidate);
    for (let element: Element | null = host; element; ) {
      observer.observe(element, {
        attributes: true,
        attributeFilter: [
          'data-jp-theme',
          'data-jp-accent',
          'data-jp-density',
          'dir',
          'class',
          'style',
        ],
      });
      const root = element.getRootNode();
      element =
        element.parentElement ??
        (root instanceof win.ShadowRoot ? root.host : null);
    }
    const media = win.matchMedia?.('(forced-colors: active)');
    const updateForcedColors = () => forcedColors.set(media?.matches ?? false);
    updateForcedColors();
    media?.addEventListener('change', updateForcedColors);
    destroyRef.onDestroy(() => {
      observer.disconnect();
      media?.removeEventListener('change', updateForcedColors);
    });
  });

  afterRenderEffect(() => {
    revision();
    const element = canvas()?.nativeElement;
    const current = ++generation;
    chart?.destroy();
    chart = undefined;
    rendered.set(false);
    engineError.set(false);
    if (!element || forcedColors()) return;

    const style = host.ownerDocument.defaultView?.getComputedStyle(host);
    const config = configure(
      (name) =>
        style?.getPropertyValue('--jp-color-' + name).trim() || 'currentColor',
    );
    void import('chart.js')
      .then((engine) => {
        if (current !== generation || destroyRef.destroyed) return;
        engine.Chart.register(engine.Tooltip);
        if (config.type === 'doughnut') {
          engine.Chart.register(engine.DoughnutController, engine.ArcElement);
        } else if (config.type === 'scatter') {
          engine.Chart.register(
            engine.ScatterController,
            engine.PointElement,
            engine.LinearScale,
          );
        } else {
          engine.Chart.register(
            engine.BarController,
            engine.LineController,
            engine.BarElement,
            engine.LineElement,
            engine.PointElement,
            engine.CategoryScale,
            engine.LinearScale,
            engine.Filler,
          );
        }
        try {
          chart = new engine.Chart(element, config);
          if (!chart.ctx) throw new Error('Chart has no canvas context');
          rendered.set(true);
        } catch (error) {
          (chart ?? engine.Chart.getChart(element))?.destroy();
          chart = undefined;
          throw error;
        }
      })
      .catch(() => {
        if (current === generation && !destroyRef.destroyed)
          engineError.set(true);
      });
  });

  return { rendered, engineError, forcedColors, retry: invalidate };
}
