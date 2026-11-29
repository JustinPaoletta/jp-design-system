import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import {
  SOFT_ICON_PATHS,
  SOLID_ICON_PATHS,
  TWO_TONE_ICON_PATHS,
} from './icon-variants';
/** Original JP outline glyphs, drawn on a 16-unit grid. */
export const JP_ICON_PATHS = {
  check: 'M3 8.5l3 3L13 4',
  close: 'M4 4l8 8M12 4l-8 8',
  search: 'M10.8 10.8l3.4 3.4M12 7a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
  'chevron-down': 'M3.5 6l4.5 4 4.5-4',
  'chevron-right': 'M6 3.5l4 4.5-4 4.5',
  play: 'M5 3.5 12 8 5 12.5z',
  pause: 'M5.5 3.5v9m5-9v9',
  plus: 'M8 3v10M3 8h10',
  minus: 'M3 8h10',
  info: 'M8 7.5v4M8 4.5h.01M14 8a6 6 0 1 1-12 0 6 6 0 0 1 12 0',
  warning: 'M8 2L1.5 14h13L8 2zM8 6v4M8 12h.01',
  user: 'M2.5 14v-1a4 4 0 0 1 4-4h3a4 4 0 0 1 4 4v1M10.5 4.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
  copy: 'M6.5 6.5h7v7h-7zM9.5 4V2.5h-7v7H4',
  'external-link': 'M10 2.5h3.5V6M13.5 2.5L7 9M7 2.5H2.5v11h11V9',
  edit: 'M9.5 4 12 6.5 M2.5 13.5l.8-3.4 7.5-7.5a1.5 1.5 0 0 1 2.1 0l.5.5a1.5 1.5 0 0 1 0 2.1l-7.5 7.5z',
  trash:
    'M2.5 4.5h11 M6 4.5V2.75h4V4.5 M4 4.5l.65 8.25A1.25 1.25 0 0 0 5.9 14h4.2a1.25 1.25 0 0 0 1.25-1.25L12 4.5 M7 7.25v4 M9 7.25v4',
  download:
    'M8 2v7.5 M5 6.5l3 3 3-3 M2.5 9.5v3.25A1.25 1.25 0 0 0 3.75 14h8.5a1.25 1.25 0 0 0 1.25-1.25V9.5',
  upload:
    'M8 10V2.5 M5 5.5l3-3 3 3 M2.5 9.5v3.25A1.25 1.25 0 0 0 3.75 14h8.5a1.25 1.25 0 0 0 1.25-1.25V9.5',
  filter: 'M2 3.25h12L9.5 8.5v3.25L6.5 13V8.5z',
  settings:
    'M6.64 3.55 6.93 1.94h2.14l.29 1.61 1.81 1.05 1.54-.55 1.07 1.85-1.25 1.05v2.1l1.25 1.05-1.07 1.85-1.54-.55-1.81 1.05-.29 1.61H6.93l-.29-1.61-1.81-1.05-1.54.55-1.07-1.85 1.25-1.05v-2.1L2.22 5.9l1.07-1.85 1.54.55z M10 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  'more-horizontal': 'M3.5 8h.01 M8 8h.01 M12.5 8h.01',
  refresh: 'M13.5 9a5.6 5.6 0 1 1-.2-3 M13.3 2.5V6H9.8',
  'arrow-start': 'M13.5 8h-11 M6.5 4l-4 4 4 4',
  'arrow-end': 'M2.5 8h11 M9.5 4l4 4-4 4',
  'arrow-up': 'M8 13.5v-11 M4 6.5l4-4 4 4',
  'arrow-down': 'M8 2.5v11 M4 9.5l4 4 4-4',
  'chevron-up': 'M3.5 10l4.5-4 4.5 4',
  'chevron-start': 'M10 3.5 6 8l4 4.5',
  home: 'M2 7.5 8 2l6 5.5 M3.75 6v7.75h2.5V10h3.5v3.75h2.5V6',
  menu: 'M2.75 4.25h10.5 M2.75 8h10.5 M2.75 11.75h10.5',
  'panel-start':
    'M6 2.75v10.5 M3.5 2.75h9A1.25 1.25 0 0 1 13.75 4v8a1.25 1.25 0 0 1-1.25 1.25h-9A1.25 1.25 0 0 1 2.25 12V4a1.25 1.25 0 0 1 1.25-1.25z',
  calendar:
    'M2.5 6.25h11 M5 2v2.75 M11 2v2.75 M3.75 3.25h8.5a1.25 1.25 0 0 1 1.25 1.25v8.25A1.25 1.25 0 0 1 12.25 14h-8.5a1.25 1.25 0 0 1-1.25-1.25V4.5a1.25 1.25 0 0 1 1.25-1.25z M5 9h.01 M8 9h.01 M11 9h.01',
  clock: 'M8 4.5v3.75l2.25 1.5 M14 8a6 6 0 1 1-12 0 6 6 0 0 1 12 0',
  'check-circle': 'M5 8l2 2 4-4 M14 8a6 6 0 1 1-12 0 6 6 0 0 1 12 0',
  error:
    'M5.8 5.8l4.4 4.4 M10.2 5.8l-4.4 4.4 M14 8a6 6 0 1 1-12 0 6 6 0 0 1 12 0',
  bell: 'M12 6.25c0-2.1-1.55-3.75-4-3.75S4 4.15 4 6.25c0 2.9-.55 3.6-1.5 4.9h11c-.95-1.3-1.5-2-1.5-4.9z M6.5 13.35a1.7 1.7 0 0 0 3 0',
  eye: 'M1.75 8Q4.45 3.5 8 3.5T14.25 8Q11.55 12.5 8 12.5T1.75 8z M10 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  'eye-off':
    'M2.25 2.25l11.5 11.5 M5.2 4.2Q6.55 3.5 8 3.5q3.55 0 6.25 4.5-.9 1.5-2 2.5 M9.8 12.2q-.85.3-1.8.3Q4.45 12.5 1.75 8q.95-1.55 2.15-2.55 M9.4 6.6a2 2 0 0 1 .6 1.4 M6 8a2 2 0 0 0 2 2',
  sort: 'M5 12.75v-9.5 M2.5 5.75 5 3.25l2.5 2.5 M11 3.25v9.5 M8.5 10.25l2.5 2.5 2.5-2.5',
  star: 'M8 1.9 9.9 5.9l4.35.55-3.2 3.05.8 4.3L8 11.75 4.15 13.8l.8-4.3-3.2-3.05 4.35-.55z',
  help: 'M6 6.35a2 2 0 0 1 4 0c0 1.55-2 1.5-2 2.9 M8 11.65h.01 M14 8a6 6 0 1 1-12 0 6 6 0 0 1 12 0',
  folder:
    'M2 4.1A1.1 1.1 0 0 1 3.1 3h3l1.4 1.75h5.4A1.1 1.1 0 0 1 14 5.85v6.3a1.1 1.1 0 0 1-1.1 1.1H3.1A1.1 1.1 0 0 1 2 12.15z',
  file: 'M9 2.25v3.5h3.5 M4.75 2.25H9l3.5 3.5v6.75a1.25 1.25 0 0 1-1.25 1.25h-6.5A1.25 1.25 0 0 1 3.5 12.5v-9a1.25 1.25 0 0 1 1.25-1.25z M5.75 8.5h4.5 M5.75 11h4.5',
  link: 'M6.75 5.5 8.8 3.45a2.65 2.65 0 0 1 3.75 3.75L10.5 9.25 M9.25 10.5 7.2 12.55A2.65 2.65 0 0 1 3.45 8.8L5.5 6.75 M6.4 9.6l3.2-3.2',
} as const;
export type JpIconName = keyof typeof JP_ICON_PATHS;
export type JpIconVariant = 'outline' | 'soft-outline' | 'solid' | 'two-tone';

const RTL_MIRRORED_ICONS = new Set<JpIconName>([
  'chevron-right',
  'chevron-start',
  'arrow-start',
  'arrow-end',
  'panel-start',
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
  readonly path = computed(() => {
    const name = this.name();
    switch (this.variant()) {
      case 'solid':
        return SOLID_ICON_PATHS[name];
      case 'two-tone':
        return TWO_TONE_ICON_PATHS[name][0];
      case 'soft-outline':
        return SOFT_ICON_PATHS[name] ?? JP_ICON_PATHS[name];
      default:
        return JP_ICON_PATHS[name];
    }
  });
  protected readonly tones = computed(() =>
    this.variant() === 'two-tone' ? TWO_TONE_ICON_PATHS[this.name()] : null,
  );
  protected readonly filled = computed(
    () =>
      this.variant() === 'solid' ||
      this.tones()?.[2] === 'primary' ||
      this.tones()?.[2] === 'both',
  );
  readonly dimension = computed(() => `var(--jp-size-icon-${this.size()})`);
  protected readonly directional = computed(() =>
    RTL_MIRRORED_ICONS.has(this.name()),
  );
}
