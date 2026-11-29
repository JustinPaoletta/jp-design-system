import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { JP_ICON_PATHS, paintIcon } from './icon-variants';
export { JP_ICON_PATHS } from './icon-variants';
export type JpIconName = keyof typeof JP_ICON_PATHS;
export type JpIconVariant = 'outline' | 'soft-outline' | 'solid' | 'two-tone';

const RTL_MIRRORED_ICONS = new Set<JpIconName>([
  'chevron-right',
  'chevron-start',
  'arrow-start',
  'arrow-end',
  'panel-start',
  'chevron-end',
  'chevrons-start',
  'chevrons-end',
  'log-in',
  'log-out',
  'undo',
  'redo',
]);

@Component({
  selector: 'jp-icon',

  templateUrl: './icon.html',
  styleUrl: './icon.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JpIcon {
  readonly name = input.required<JpIconName>();
  readonly size = input<'sm' | 'md' | 'lg'>('lg');
  readonly variant = input<JpIconVariant>('outline');
  /** A CSS color for the second tone. An empty value uses the theme accent. */
  readonly accentColor = input<string | null>(null);
  /** Empty labels make icons decorative. Name actions on their containing control. */
  readonly label = input('');
  protected readonly layers = computed(() =>
    paintIcon(this.name(), this.variant()),
  );
  // Composite the interiors together so nested bodies keep a flat 14% tint.
  protected readonly tintedBodies = computed(() =>
    this.layers().filter((layer) => layer.tint),
  );
  readonly path = computed(() => {
    const layers = this.layers();
    const primary = layers.filter((layer) => !layer.accent);
    return (primary.length ? primary : layers)
      .map((layer) => layer.d)
      .join(' ');
  });
  readonly dimension = computed(() => `var(--jp-size-icon-${this.size()})`);
  protected readonly directional = computed(() =>
    RTL_MIRRORED_ICONS.has(this.name()),
  );
}
