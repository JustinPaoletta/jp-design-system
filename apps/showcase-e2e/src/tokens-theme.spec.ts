import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import * as path from 'node:path';

const GENERATED_TOKENS = JSON.parse(
  readFileSync(
    path.resolve(__dirname, '../../../libs/tokens/src/generated/tokens.json'),
    'utf8',
  ),
) as Record<string, unknown>;

function getToken(pathValue: string): string {
  const resolved = pathValue
    .split('.')
    .reduce<unknown>(
      (current, segment) =>
        current && typeof current === 'object'
          ? (current as Record<string, unknown>)[segment]
          : undefined,
      GENERATED_TOKENS,
    );

  if (typeof resolved !== 'string') {
    throw new Error(`Token not found at ${pathValue}`);
  }

  return resolved.toLowerCase();
}

const DEFAULT_ACCENT_SOLID = getToken(
  'semantic.accent.gold.color.accent.solid',
);
async function getCssVar(page: Page, variable: string) {
  return page.evaluate((name) => {
    const value = getComputedStyle(document.documentElement)
      .getPropertyValue(name)
      .trim()
      .toLowerCase();
    return value.replace(/^(-?)\./, '$10.');
  }, variable);
}

test.describe('showcase token theming', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('uses dark, gold and default density when no data attributes are present', async ({
    page,
  }) => {
    await expect(page.locator('h1')).toContainText('Discovery Day companion');

    await expect(page.locator('html')).not.toHaveAttribute(
      'data-jp-theme',
      /.+/,
    );
    await expect(page.locator('html')).not.toHaveAttribute(
      'data-jp-accent',
      /.+/,
    );
    await expect(page.locator('html')).not.toHaveAttribute(
      'data-jp-density',
      /.+/,
    );

    expect(await getCssVar(page, '--jp-color-accent-solid')).toBe(
      DEFAULT_ACCENT_SOLID,
    );
    expect(await getCssVar(page, '--jp-color-surface-canvas')).toBe(
      getToken('semantic.base.color.surface.canvas'),
    );
    expect(await getCssVar(page, '--jp-space-md')).toBe('1rem');
  });

  test('switches accent tokens when data-jp-accent changes', async ({
    page,
  }) => {
    for (const accent of ['gold', 'neon', 'cobalt']) {
      await page.evaluate(
        (accent) =>
          document.documentElement.setAttribute('data-jp-accent', accent),
        accent,
      );
      await expect(page.locator('html')).toHaveAttribute(
        'data-jp-accent',
        accent,
      );
      expect(await getCssVar(page, '--jp-color-accent-solid')).toBe(
        getToken(`semantic.accent.${accent}.color.accent.solid`),
      );
    }

    await page.evaluate(() => {
      document.documentElement.removeAttribute('data-jp-accent');
    });

    await expect(page.locator('html')).not.toHaveAttribute(
      'data-jp-accent',
      /.+/,
    );
    expect(await getCssVar(page, '--jp-color-accent-solid')).toBe(
      DEFAULT_ACCENT_SOLID,
    );
  });

  test('switches spacing and control size tokens when data-jp-density=compact', async ({
    page,
  }) => {
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-jp-density', 'compact');
    });

    await expect(page.locator('html')).toHaveAttribute(
      'data-jp-density',
      'compact',
    );
    expect(await getCssVar(page, '--jp-space-md')).toBe('0.75rem');
    expect(await getCssVar(page, '--jp-size-control-md')).toBe('2rem');

    await page.evaluate(() => {
      document.documentElement.removeAttribute('data-jp-density');
    });

    await expect(page.locator('html')).not.toHaveAttribute(
      'data-jp-density',
      /.+/,
    );
    expect(await getCssVar(page, '--jp-space-md')).toBe('1rem');
    expect(await getCssVar(page, '--jp-size-control-md')).toBe('2.5rem');
  });

  for (const [theme, scale, accents] of [
    ['dark', 'semantic.base', 'semantic.accent'],
    ['light', 'semantic.theme.light.base', 'semantic.theme.light.accent'],
  ] as const) {
    test(`${theme} theme composes with all accents and densities`, async ({
      page,
    }) => {
      const main = page.getByRole('main');

      for (const [accent, localAccent] of [
        ['gold', 'cobalt'],
        ['neon', 'cobalt'],
        ['cobalt', 'gold'],
      ]) {
        for (const density of ['default', 'compact']) {
          const actual = await main.evaluate(
            (element, { theme, accent, density, localAccent }) => {
              const root = document.documentElement;
              root.dataset['jpTheme'] = theme;
              root.dataset['jpAccent'] = accent;
              root.dataset['jpDensity'] = density;
              element.dataset['jpAccent'] = localAccent;
              element.dataset['jpTheme'] = theme === 'dark' ? 'light' : 'dark';
              const read = (target: Element) => {
                const style = getComputedStyle(target);
                const color = (name: string) =>
                  style.getPropertyValue(`--jp-color-${name}`).trim();
                return {
                  scheme: style.colorScheme,
                  canvas: color('surface-canvas'),
                  foreground: color('foreground-primary'),
                  solid: color('accent-solid'),
                  button: color('button-primary-bg'),
                  ring: color('focus-ring'),
                  chart: color('chart-series-1'),
                  size: style.getPropertyValue('--jp-size-control-md').trim(),
                };
              };
              return [read(root), read(element)];
            },
            { theme, accent, density, localAccent },
          );
          const expected = [accent, localAccent].map((family) => ({
            scheme: theme,
            canvas: getToken(`${scale}.color.surface.canvas`),
            foreground: getToken(`${scale}.color.text.primary`),
            solid: getToken(`${accents}.${family}.color.accent.solid`),
            button: getToken(`${accents}.${family}.color.accent.solid`),
            ring: getToken(`${accents}.${family}.color.accent.focus`),
            chart: getToken(`${accents}.${family}.color.chart.series-1`),
            size: density === 'compact' ? '2rem' : '2.5rem',
          }));
          expect(actual, `${theme}, ${accent}, ${density}`).toEqual(expected);
        }
      }
    });
  }

  test('changes the Showcase theme without losing form state', async ({
    page,
  }) => {
    await page.goto('/controls');
    const email = page.getByRole('textbox', { name: 'Email', exact: true });
    await email.fill('notes@riverbend.example');
    await page.getByText('Preview settings', { exact: true }).click();
    const light = page.getByRole('switch', { name: 'Light theme' });
    await expect(light).toHaveAttribute('aria-checked', 'false');
    await light.press('Space');
    await expect(light).toBeFocused();
    await expect(light).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('html')).toHaveAttribute(
      'data-jp-theme',
      'light',
    );
    await expect(email).toHaveValue('notes@riverbend.example');
    await light.press('Space');
    await expect(light).toHaveAttribute('aria-checked', 'false');
    await expect(page.locator('html')).toHaveAttribute('data-jp-theme', 'dark');
    await expect(email).toHaveValue('notes@riverbend.example');
  });

  test('repaints native overlays while they are open', async ({ page }) => {
    await page.goto('/overlays');
    const opener = page.getByRole('button', { name: 'Remove from collection' });
    await opener.press('Enter');
    const dialog = page.getByRole('dialog', {
      name: 'Remove from collection?',
    });
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate((element) => element.matches(':modal'))).toBe(
      true,
    );
    const dialogColors = () =>
      dialog.evaluate((element) => ({
        panel: getComputedStyle(element).backgroundColor,
        backdrop: getComputedStyle(element, '::backdrop').backgroundColor,
      }));
    const dark = await dialogColors();
    await page.locator('html').evaluate((element) => {
      element.dataset['jpTheme'] = 'light';
    });
    const light = await dialogColors();
    expect(light.panel).not.toBe(dark.panel);
    expect(light.backdrop).not.toBe(dark.backdrop);

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();

    const filter = page.getByRole('button', { name: 'Filters', exact: true });
    await filter.press('Enter');
    const popover = page.locator('[jppopovercontent]');
    await expect(popover).toBeVisible();
    expect(
      await popover.evaluate((element) => element.matches(':popover-open')),
    ).toBe(true);
    const lightPanel = await popover.evaluate(
      (element) => getComputedStyle(element).backgroundColor,
    );
    await page.locator('html').evaluate((element) => {
      element.removeAttribute('data-jp-theme');
    });
    await expect(popover).not.toHaveCSS('background-color', lightPanel);
    await page.keyboard.press('Escape');
    await expect(popover).toBeHidden();
    await expect(filter).toBeFocused();
  });

  test('redraws a live chart without resetting its inspection controls', async ({
    page,
  }) => {
    await page.goto('/app-shell');
    const chart = page.locator('jp-chart');
    await chart.getByText('View chart data', { exact: true }).click();
    const galleries = chart.getByRole('button', { name: 'Galleries' });
    await galleries.click();
    const inspect = chart.getByRole('combobox', { name: 'Inspect category' });
    await inspect.click();
    await chart.getByRole('option', { name: '5 p.m.', exact: true }).click();
    const plot = chart.locator('.plot');
    await expect(plot).toHaveAttribute('data-rendered', 'true');
    const pixels = () =>
      chart
        .locator('canvas')
        .evaluate((canvas) => (canvas as HTMLCanvasElement).toDataURL());
    const darkPlot = await pixels();
    await page.locator('html').evaluate((element) => {
      element.dataset['jpTheme'] = 'light';
    });
    await expect
      .poll(async () => {
        return (
          (await plot.getAttribute('data-rendered')) === 'true' &&
          (await pixels()) !== darkPlot
        );
      })
      .toBe(true);
    await expect(galleries).toHaveAttribute('aria-pressed', 'false');
    await expect(inspect).toHaveText('5 p.m.');
    await expect(chart.getByRole('table')).toBeVisible();
  });
});
