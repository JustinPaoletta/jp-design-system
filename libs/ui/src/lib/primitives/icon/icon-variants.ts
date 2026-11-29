import { editing } from './icon-editing';
import { media } from './icon-media';
import { navigation } from './icon-navigation';
import { status } from './icon-status';
import type { JpIconVariant } from './icon';

const GLYPHS = { ...navigation, ...editing, ...status, ...media };
type Name = keyof typeof GLYPHS;

/** Combined path data is also available to existing outline-path consumers. */
export const JP_ICON_PATHS = Object.fromEntries(
  Object.entries(GLYPHS).map(([name, glyph]) => [
    name,
    glyph.parts.map((part) => part.d).join(' '),
  ]),
) as { readonly [K in Name]: string };

export interface PaintedPath {
  d: string;
  fill: boolean;
  stroke: boolean;
  accent?: boolean;
  tint?: boolean;
}

export function paintIcon(name: Name, variant: JpIconVariant): PaintedPath[] {
  const glyph = GLYPHS[name];
  if (variant === 'solid') {
    return glyph.solid.map((d) => ({ d, fill: true, stroke: false }));
  }
  const layers: PaintedPath[] = [];
  for (const part of glyph.parts) {
    const soft = variant === 'soft-outline';
    const d = soft ? (part.soft ?? part.d) : part.d;
    if (variant === 'two-tone' && part.accentFill) {
      layers.push({
        d: part.accentFill,
        accent: true,
        fill: true,
        stroke: false,
      });
    }
    const tint = soft && part.paint === 'body';
    layers.push({
      d,
      tint,
      fill: part.paint === 'fill',
      stroke: part.paint !== 'fill',
      accent: variant === 'two-tone' && part.tone === 'accent',
    });
  }
  return layers;
}
