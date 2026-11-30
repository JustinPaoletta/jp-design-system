import type { TestRunnerConfig } from '@storybook/test-runner';

/** Matches Storybook's built-in `mobile1` viewport and stays under the shell's 48rem breakpoint. */
const MOBILE_VIEWPORT = { width: 390, height: 844 };
const DESKTOP_VIEWPORT = { width: 1280, height: 720 };

async function checkGuide(
  page: Parameters<NonNullable<TestRunnerConfig['postVisit']>>[0],
) {
  const url = new URL('./', page.url());
  const guidePage = await page.context().newPage();
  try {
    await guidePage.goto(url.toString());
    const guide = guidePage.frameLocator('#storybook-preview-iframe');
    await guide.locator('h1#jp-design-system').waitFor({ timeout: 5_000 });
    await guide
      .getByRole('link', { name: 'Install the Angular packages' })
      .click();
    await guide.locator('h1#install-and-set-up').waitFor({ timeout: 5_000 });
  } finally {
    await guidePage.close();
  }
}

const config: TestRunnerConfig = {
  async preVisit(page, context) {
    const id = context.id.toLowerCase();
    const name = context.name.toLowerCase();
    const isMobile =
      id.includes('mobile') ||
      name.includes('mobile') ||
      id.includes('mobiledrawer');

    await page.setViewportSize(isMobile ? MOBILE_VIEWPORT : DESKTOP_VIEWPORT);
  },
  async postVisit(page, context) {
    if (context.hasFailure) return;
    if (context.id === 'compositions-save-visit-notes--save-and-retry') {
      await checkGuide(page);
      return;
    }
    const chartId = 'primitives-data-display-chart';
    if (context.id !== `${chartId}--light-theme`) return;

    const docsUrl = new URL(page.url());
    docsUrl.search = new URLSearchParams({
      id: `${chartId}--docs`,
      viewMode: 'docs',
    }).toString();
    const docsPage = await page.context().newPage();
    try {
      await docsPage.goto(docsUrl.toString());

      await docsPage
        .locator(
          `html[data-jp-theme="dark"] #story--${chartId}--default jp-chart`,
        )
        .waitFor();
      await docsPage
        .frameLocator(`#story--${context.id} iframe`)
        .locator('html[data-jp-theme="light"][data-jp-accent="cobalt"]')
        .locator('jp-chart .plot[data-rendered="true"]')
        .waitFor();
    } finally {
      await docsPage.close();
    }
  },
};

export default config;
