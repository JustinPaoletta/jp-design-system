import path from 'node:path';

const TOKEN_ROOT = process.env.JP_TOKEN_SOURCE_ROOT ?? 'libs/tokens/src/tokens';
const variant = process.env.JP_TOKEN_VARIANT ?? 'base';
const outputRoot =
  process.env.JP_TOKEN_OUT_DIR ?? 'libs/tokens/src/generated/.tmp';
const outputPath = path.resolve(process.cwd(), outputRoot);
const buildPath = `${outputPath}${path.sep}`;

const normalizePath = (value) => value.split(path.sep).join('/');
const fromFile = (needle) => (token) =>
  normalizePath(token.filePath ?? '').endsWith(needle);

const primitives = `${TOKEN_ROOT}/primitives/**/*.json`;
const lightRoot = 'html[data-jp-theme="light"]';

function accentVariant(family, light = false) {
  const name = light ? `accent.light.${family}` : `accent.${family}`;
  const accent = `[data-jp-accent="${family}"]`;
  let selector = family === 'gold' ? `:root, ${accent}` : accent;
  if (light) {
    const root = family === 'gold' ? lightRoot : `${lightRoot}${accent}`;
    selector = `${root},\n${lightRoot} ${accent}`;
  }
  return {
    source: [primitives, `${TOKEN_ROOT}/semantic/${name}.json`],
    transformGroup: 'css',
    destination: `${name.replaceAll('.', '-')}.css`,
    format: 'css/variables',
    options: { selector },
    filter: fromFile(`/semantic/${name}.json`),
  };
}

const variants = {
  base: {
    source: [primitives, `${TOKEN_ROOT}/semantic/base.json`],
    transformGroup: 'css',
    destination: 'base.css',
    format: 'css/variables',
    options: {
      selector: ':root',
      // Retain references so aliases use the active values in their scope.
      outputReferences: true,
    },
  },
  accentGold: accentVariant('gold'),
  accentNeon: accentVariant('neon'),
  accentCobalt: accentVariant('cobalt'),
  themeLight: {
    include: [primitives, `${TOKEN_ROOT}/semantic/base.json`],
    source: [`${TOKEN_ROOT}/semantic/theme.light.json`],
    transformGroup: 'css',
    destination: 'theme-light.css',
    format: 'css/variables',
    options: { selector: lightRoot },
    filter: fromFile('/semantic/theme.light.json'),
  },
  accentLightGold: accentVariant('gold', true),
  accentLightNeon: accentVariant('neon', true),
  accentLightCobalt: accentVariant('cobalt', true),
  compact: {
    source: [
      primitives,
      `${TOKEN_ROOT}/semantic/base.json`,
      `${TOKEN_ROOT}/modes/density.compact.json`,
    ],
    transformGroup: 'css',
    destination: 'compact.css',
    format: 'css/variables',
    options: {
      selector: '[data-jp-density="compact"]',
    },
    filter: fromFile('/modes/density.compact.json'),
  },
};

const selected = variants[variant];

if (!selected) {
  throw new Error(
    `Unknown JP_TOKEN_VARIANT "${variant}". Expected one of: ${Object.keys(variants).join(', ')}`,
  );
}

export default {
  include: selected.include,
  source: selected.source,
  platforms: {
    jp: {
      transformGroup: selected.transformGroup,
      prefix: 'jp',
      buildPath,
      files: [
        {
          destination: selected.destination,
          format: selected.format,
          options: selected.options,
          filter: selected.filter,
        },
      ],
    },
  },
};
