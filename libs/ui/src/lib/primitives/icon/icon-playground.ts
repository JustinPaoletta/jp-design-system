import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { JpIcon, type JpIconName, type JpIconVariant } from './icon';

interface PickerColor {
  hue: number;
  saturation: number;
  brightness: number;
}

const defaultColor = fromHex('7CA7FF');
const clamp = (value: number) => Math.max(0, Math.min(1, value));

function fromHex(hex: string): PickerColor {
  const rgb = Number.parseInt(hex, 16);
  const red = (rgb >> 16) / 255;
  const green = ((rgb >> 8) & 255) / 255;
  const blue = (rgb & 255) / 255;
  const brightness = Math.max(red, green, blue);
  const delta = brightness - Math.min(red, green, blue);

  if (delta === 0) return { hue: 0, saturation: 0, brightness };
  const sector =
    brightness === red
      ? (green - blue) / delta
      : brightness === green
        ? 2 + (blue - red) / delta
        : 4 + (red - green) / delta;
  return {
    hue: ((sector + 6) % 6) * 60,
    saturation: delta / brightness,
    brightness,
  };
}

function toHex({ hue, saturation, brightness }: PickerColor): string {
  const channel = (offset: number) => {
    const position = (offset + hue / 60) % 6;
    const factor = Math.max(0, Math.min(position, 4 - position, 1));
    return Math.round(255 * brightness * (1 - saturation * factor))
      .toString(16)
      .padStart(2, '0');
  };
  return ('#' + channel(5) + channel(3) + channel(1)).toUpperCase();
}

@Component({
  selector: 'jp-icon-playground',
  imports: [JpIcon],
  templateUrl: './icon-playground.html',
  styleUrl: './icon-playground.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JpIconPlayground {
  protected readonly styles = [
    { id: 'solid', label: 'Solid' },
    { id: 'soft-outline', label: 'Soft outline' },
    { id: 'two-tone', label: 'Two-tone' },
  ] as const;
  protected readonly icons = [
    { id: 'home', label: 'Home' },
    { id: 'search', label: 'Search' },
    { id: 'calendar', label: 'Calendar' },
    { id: 'filter', label: 'Filter' },
    { id: 'settings', label: 'Settings' },
    { id: 'download', label: 'Download' },
  ] as const;
  protected readonly toolbar = ['search', 'calendar', 'filter'] as const;
  protected readonly variant = signal<JpIconVariant>('two-tone');
  protected readonly selected = signal<JpIconName>('calendar');
  private readonly colors = signal<Partial<Record<JpIconName, PickerColor>>>({
    calendar: defaultColor,
  });
  private readonly hexDraft = signal<string | null>(null);
  protected readonly selectedLabel = computed(
    () => this.icons.find(({ id }) => id === this.selected())?.label,
  );
  protected readonly customColor = computed(
    () => this.colors()[this.selected()],
  );
  protected readonly currentColor = computed(
    () => this.customColor() ?? defaultColor,
  );
  protected readonly hexValue = computed(
    () => this.hexDraft() ?? toHex(this.currentColor()),
  );
  protected readonly hexInvalid = computed(
    () => !/^#[\da-f]{6}$/i.test(this.hexValue()),
  );
  protected readonly pickerLabel = computed(() => {
    const { saturation, brightness } = this.currentColor();
    return `Saturation ${Math.round(saturation * 100)}%, brightness ${Math.round(brightness * 100)}%. Use arrow keys to adjust.`;
  });

  protected accentFor(name: JpIconName): string | null {
    const color = this.colors()[name];
    return color ? toHex(color) : null;
  }

  protected select(name: JpIconName): void {
    this.selected.set(name);
    this.hexDraft.set(null);
  }

  protected useCustomColor(): void {
    this.setColor(this.currentColor());
  }

  protected useThemeAccent(): void {
    this.hexDraft.set(null);
    this.colors.update((colors) => ({
      ...colors,
      [this.selected()]: undefined,
    }));
  }

  protected editHex(value: string): void {
    const hex = value.trim();
    if (/^#[\da-f]{6}$/i.test(hex)) {
      this.setColor(fromHex(hex.slice(1)));
    } else {
      this.hexDraft.set(value);
    }
  }

  protected changeHue(hue: number): void {
    this.setColor({ ...this.currentColor(), hue });
  }

  protected pickColor(event: PointerEvent, plane: HTMLButtonElement): void {
    if (event.type === 'pointerdown') {
      if (event.button !== 0) return;
      plane.setPointerCapture(event.pointerId);
    } else if (!plane.hasPointerCapture(event.pointerId)) {
      return;
    }
    const bounds = plane.getBoundingClientRect();
    this.setColor({
      ...this.currentColor(),
      saturation: clamp((event.clientX - bounds.left) / bounds.width),
      brightness: clamp(1 - (event.clientY - bounds.top) / bounds.height),
    });
  }

  protected moveColor(event: KeyboardEvent): void {
    const color = { ...this.currentColor() };
    const step = event.shiftKey ? 0.1 : 0.01;
    switch (event.key) {
      case 'ArrowLeft':
        color.saturation -= step;
        break;
      case 'ArrowRight':
        color.saturation += step;
        break;
      case 'ArrowDown':
        color.brightness -= step;
        break;
      case 'ArrowUp':
        color.brightness += step;
        break;
      default:
        return;
    }
    event.preventDefault();
    this.setColor({
      ...color,
      saturation: clamp(color.saturation),
      brightness: clamp(color.brightness),
    });
  }

  private setColor(color: PickerColor): void {
    this.hexDraft.set(null);
    this.colors.update((colors) => ({ ...colors, [this.selected()]: color }));
  }
}
