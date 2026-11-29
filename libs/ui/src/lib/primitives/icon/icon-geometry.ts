/** Paint each part separately so a detail line can never close a tinted body. */
export interface IconPart {
  d: string;
  soft?: string;
  paint: 'stroke' | 'body' | 'fill';
  tone?: 'accent';
  accentFill?: string;
}

export function line(d: string, soft?: string): IconPart {
  return { d, soft, paint: 'stroke' };
}

export function body(d: string, soft?: string): IconPart {
  return { d, soft, paint: 'body' };
}

export function ink(d: string): IconPart {
  return { d, paint: 'fill' };
}

export function accent(part: IconPart): IconPart {
  return { ...part, tone: 'accent' };
}

/** A two-tone interior retains a primary-color rim. */
export function interior(part: IconPart, area = part.d): IconPart {
  return { ...part, accentFill: area };
}

export function glyph(solid: string | string[], ...parts: IconPart[]) {
  return { solid: typeof solid === 'string' ? [solid] : solid, parts };
}

export function circle(x: number, y: number, r: number) {
  return `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
}

export function rect(x: number, y: number, w: number, h: number, r = 0) {
  if (!r) return `M${x} ${y}h${w}v${h}h${-w}Z`;
  return `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}Z`;
}

export function compound(...subpaths: string[]) {
  return subpaths.join(' ');
}
