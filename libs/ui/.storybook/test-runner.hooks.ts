import type { TestRunnerConfig } from '@storybook/test-runner';

/** Matches Storybook's built-in `mobile1` viewport and stays under the shell's 48rem breakpoint. */
const MOBILE_VIEWPORT = { width: 390, height: 844 };
const DESKTOP_VIEWPORT = { width: 1280, height: 720 };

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
    const chartId = 'primitives-data-display-chart';
    if (context.id !== `${chartId}--light-theme` || context.hasFailure) return;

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
