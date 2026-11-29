export interface HslColor {
  hue: number;
  saturation: number;
  lightness: number;
}

export function normalizeColorHex(value: unknown): string | null {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
    ? value.toUpperCase()
    : null;
}

export function hexToHsl(hex: string, achromaticHue = 0): HslColor {
  const red = parseInt(hex.slice(1, 3), 16) / 255;
  const green = parseInt(hex.slice(3, 5), 16) / 255;
  const blue = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const chroma = max - min;
  const lightness = (max + min) / 2;

  if (!chroma) {
    return { hue: achromaticHue, saturation: 0, lightness: lightness * 100 };
  }

  let sector = (red - green) / chroma + 4;
  if (max === red) sector = (green - blue) / chroma;
  else if (max === green) sector = (blue - red) / chroma + 2;

  return {
    hue: (sector * 60 + 360) % 360,
    saturation: (chroma / (1 - Math.abs(2 * lightness - 1))) * 100,
    lightness: lightness * 100,
  };
}

export function hslToHex({ hue, saturation, lightness }: HslColor): string {
  const light = lightness / 100;
  const amplitude = (saturation / 100) * Math.min(light, 1 - light);
  const channel = (offset: number): string => {
    const sector = (offset + hue / 30) % 12;
    const relative = Math.max(-1, Math.min(sector - 3, 9 - sector, 1));
    const byte = Math.round(255 * (light - amplitude * relative));
    return byte.toString(16).padStart(2, '0');
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`.toUpperCase();
}
