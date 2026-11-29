import { expect } from '@playwright/test';

const charts = [
  {
    selector: 'jp-doughnut-chart',
    name: 'Pitch mix',
    headings: ['Pitch type', 'Pitches (count)'],
    row: ['Splitter', '0'],
  },
  {
    selector: 'jp-scatter-chart',
    name: 'Batted balls',
    headings: ['Series', 'Exit velocity (mph)', 'Launch angle (degrees)'],
    row: ['Rays hitters', '92.5', '-3.5'],
  },
];

async function inspectTable(page, entry) {
  const chart = page.locator('jp-ssr-dashboard-charts ' + entry.selector);
  await chart.locator('summary').press('Enter');
  const table = chart.getByRole('table', { name: entry.name });
  await expect(table).toBeVisible();
  await expect(table.getByRole('columnheader')).toHaveText(entry.headings);
  await expect(table.locator('tbody tr').last().locator('th, td')).toHaveText(
    entry.row,
  );
}

export async function check(page) {
  const browser = page.context().browser();
  const noScripts = await browser.newContext({ javaScriptEnabled: false });
  try {
    const rawPage = await noScripts.newPage();
    await rawPage.goto(page.url());
    for (const chart of charts) await inspectTable(rawPage, chart);
  } finally {
    await noScripts.close();
  }

  for (const entry of charts) {
    const chart = page.locator('jp-ssr-dashboard-charts ' + entry.selector);
    const plot = chart.locator('.plot');
    await expect(plot).toHaveAttribute('data-rendered', 'true');
    const canvas = chart.getByRole('img', { name: entry.name });
    expect(
      await canvas.evaluate((element) => {
        const context = element.getContext('2d');
        const { data } = context.getImageData(
          0,
          0,
          element.width,
          element.height,
        );
        return data.some((value, index) => index % 4 === 3 && value > 0);
      }),
    ).toBe(true);
    await inspectTable(page, entry);
  }

  const scatter = page.locator('jp-ssr-dashboard-charts jp-scatter-chart');
  const canvas = scatter.locator('canvas');
  const darkPixels = await canvas.evaluate((element) => element.toDataURL());
  await page.evaluate(() =>
    document.documentElement.setAttribute('data-jp-theme', 'light'),
  );
  try {
    await expect
      .poll(() => canvas.evaluate((element) => element.toDataURL()))
      .not.toBe(darkPixels);
    await expect(scatter.locator('.plot')).toHaveAttribute(
      'data-rendered',
      'true',
    );
    await expect(
      scatter.getByRole('table', { name: 'Batted balls' }),
    ).toBeVisible();
    if (browser.browserType().name() === 'chromium') {
      await page.emulateMedia({ forcedColors: 'active' });
      await expect(scatter.locator('.plot')).toBeHidden();
      await expect(
        scatter.getByRole('table', { name: 'Batted balls' }),
      ).toBeVisible();
      await page.emulateMedia({ forcedColors: 'none' });
      await expect(scatter.locator('.plot')).toHaveAttribute(
        'data-rendered',
        'true',
      );
    }
  } finally {
    await page.evaluate(() =>
      document.documentElement.removeAttribute('data-jp-theme'),
    );
  }
}
