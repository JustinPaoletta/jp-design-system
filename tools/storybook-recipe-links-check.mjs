import { chromium, expect } from '@playwright/test';

const recipes = [
  {
    former: 'compositions-save-game-notes',
    current: 'compositions-save-visit-notes',
    variant: 'save-and-retry',
    title: 'Save Visit Notes',
    role: 'textbox',
    name: 'Note title',
  },
  {
    former: 'compositions-refresh-lineup',
    current: 'compositions-refresh-program-schedule',
    variant: 'refresh-and-retry',
    title: 'Refresh Program Schedule',
    role: 'button',
    name: 'Refresh programs',
  },
];

export async function assertStorybookRecipeLinks(url) {
  const base = new URL(url);
  if (!base.pathname.endsWith('/')) base.pathname += '/';
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    for (const recipe of recipes) {
      for (const suffix of ['default', recipe.variant, 'docs']) {
        const mode = suffix === 'docs' ? 'docs' : 'story';
        const oldId = `${recipe.former}--${suffix}`;
        const newId = `${recipe.current}--${suffix}`;
        const manager = new URL(base);
        manager.searchParams.set('path', `/${mode}/${oldId}`);
        manager.searchParams.set('globals', 'theme:light');
        await page.goto(manager.href);
        const frame = page.frameLocator('#storybook-preview-iframe');
        const assertContent = async (surface) => {
          const target =
            mode === 'docs'
              ? surface.getByRole('heading', {
                  name: recipe.title,
                  exact: true,
                })
              : surface.getByRole(recipe.role, {
                  name: recipe.name,
                  exact: true,
                });
          await expect(target.first()).toBeVisible({ timeout: 20000 });
        };
        await assertContent(frame);
        const managerURL = new URL(page.url());
        expect(managerURL.searchParams.get('path')).toBe(`/${mode}/${newId}`);
        expect(managerURL.searchParams.get('globals')).toBe('theme:light');

        const preview = new URL('iframe.html', base);
        preview.searchParams.set('id', oldId);
        preview.searchParams.set('viewMode', mode);
        preview.hash = 'recipe';
        await page.goto(preview.href);
        await assertContent(page);
        const previewURL = new URL(page.url());
        expect(previewURL.searchParams.get('id')).toBe(newId);
        expect(previewURL.searchParams.get('viewMode')).toBe(mode);
        expect(previewURL.hash).toBe('#recipe');
      }
    }
    const home = new URL(base);
    await page.goto(home.href);
    await expect(
      page
        .frameLocator('#storybook-preview-iframe')
        .getByRole('heading', { name: 'JP Design System', exact: true })
        .first(),
    ).toBeVisible({ timeout: 20000 });
    expect(new URL(page.url()).searchParams.get('path')).toBe(
      '/docs/guide-start-here--docs',
    );
  } finally {
    await browser.close();
  }
}
