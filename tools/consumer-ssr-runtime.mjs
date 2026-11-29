import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, realpath, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { expect } from '@playwright/test';

const engines = { chromium, firefox, webkit };
const hydrationDiagnostic = /\bNG05\d{2,}\b|hydration (?:failed|mismatch)/i;
const refAttributes = [
  'aria-labelledby',
  'aria-describedby',
  'aria-controls',
  'aria-activedescendant',
];
const observedAttributes = ['id', 'for', ...refAttributes];
const identifiedElements = observedAttributes
  .map((name) => `[${name}]`)
  .join(',');

async function expectProbes(page, probes) {
  const failures = await page.evaluate((probes) => {
    const results = [];
    for (const { name, selector, text, attribute } of probes) {
      const matches = document.querySelectorAll(selector);
      if (matches.length !== 1) {
        results.push(
          `${name}: expected one ${selector}, found ${matches.length}`,
        );
        continue;
      }
      const node = matches[0];
      if (text) {
        const rendered = node.textContent.replace(/\s+/g, ' ').trim();
        if (!rendered.includes(text))
          results.push(
            `${name}: expected ${text}, got ${rendered.slice(0, 120)}`,
          );
      }
      if (attribute) {
        const value = node.getAttribute(attribute.name);
        if (value !== attribute.value)
          results.push(
            `${name}: expected ${attribute.name}=${attribute.value}, got ${value}`,
          );
      }
    }
    return results;
  }, probes);
  expect(failures).toEqual([]);
}

async function expectIdRelationships(page) {
  const errors = await page.evaluate(
    (attributes) => {
      const root = document.querySelector('jp-ssr-app');
      const problems = [];
      const ids = new Set();
      for (const element of root.querySelectorAll('[id]')) {
        const id = element.getAttribute('id');
        if (!id || ids.has(id)) problems.push(`Duplicate or empty ID: ${id}`);
        ids.add(id);
      }
      for (const attribute of attributes) {
        const selector = attribute === 'for' ? 'label[for]' : `[${attribute}]`;
        for (const source of root.querySelectorAll(selector)) {
          if (
            attribute === 'aria-controls' &&
            source.getAttribute('aria-expanded') === 'false'
          )
            continue;
          const targets = source
            .getAttribute(attribute)
            .split(/\s+/)
            .filter(Boolean);
          for (const target of targets) {
            if (!ids.has(target))
              problems.push(`Missing ${attribute} target: ${target}`);
          }
        }
      }
      return problems;
    },
    ['for', ...refAttributes],
  );
  expect(errors).toEqual([]);
}

async function expectRequest(url, marker) {
  const response = await fetch(`${url}/?fixture=${marker}`, {
    signal: AbortSignal.timeout(15_000),
  });
  expect(response.status).toBe(200);
  const html = await response.text();
  expect(html).toContain(`id="render-request">${marker}<`);
  expect(html).toContain('ngh=');
  expect(html).not.toMatch(/\sngskiphydration(?:\s|=|>)/i);
  const ids = [...html.matchAll(/ data-jp-ssr-id="([^"]+)"/g)].map(
    (entry) => entry[1],
  );
  expect(ids.length).toBeGreaterThan(20);
  expect(new Set(ids).size).toBe(ids.length);
  // Lazy SSR can instantiate the same hosts in a different order once a
  // deferred dependency loads. The three eager fields always start a request.
  expect(ids.slice(0, 3).map((id) => id.slice(-4))).toEqual([
    '-s-1',
    '-s-2',
    '-s-3',
  ]);
  return ids.length;
}

async function checkBrowser(browser, url, probes, checks, diagnostics, name) {
  const noScripts = await browser.newContext({ javaScriptEnabled: false });
  const rawPage = await noScripts.newPage();
  try {
    await rawPage.goto(`${url}/?fixture=no-scripts`);
    await expect(rawPage.locator('#render-request')).toHaveText('no-scripts');
    await expect(rawPage.locator('#hydration-checks')).toHaveAttribute(
      'data-ready',
      'false',
    );
    await expectProbes(rawPage, probes);
    await expectIdRelationships(rawPage);
    const shell = rawPage.locator('jp-ssr-shell');
    const sidebar = shell.locator('.jp-app-shell__sidebar');
    await expect(sidebar).toBeVisible();
    await rawPage.setViewportSize({ width: 390, height: 800 });
    await expect(sidebar).toBeHidden();
    await shell.locator('.jp-app-shell__menu-toggle').focus();
    await rawPage.keyboard.press('Tab');
    expect(
      await sidebar.evaluate((element) =>
        element.contains(element.ownerDocument.activeElement),
      ),
    ).toBe(false);
  } catch (error) {
    await writeFile(
      path.join(diagnostics, `${name}-raw.html`),
      await rawPage.content(),
    );
    throw error;
  } finally {
    await noScripts.close();
  }

  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' || hydrationDiagnostic.test(message.text()))
      errors.push(message.text());
  });
  let releaseBundle;
  const bundleGate = new Promise((resolve) => (releaseBundle = resolve));
  await page.route('**/main.js', async (route) => {
    await bundleGate;
    await route.continue();
  });

  try {
    await page.goto(`${url}/?fixture=hydration`, { waitUntil: 'commit' });
    await expect(page.locator('#hydration-checks')).toHaveAttribute(
      'data-ready',
      'false',
    );
    await page.locator('script[src="main.js"]').waitFor({ state: 'attached' });
    await expectProbes(page, probes);
    for (const selector of ['jp-media img', 'jp-avatar img']) {
      await expect
        .poll(() =>
          page
            .locator('jp-ssr-shell ' + selector)
            .evaluate((image) => image.complete && image.naturalWidth > 0),
        )
        .toBe(true);
    }
    await page.evaluate(
      ({ selectors, attributes, identified }) => {
        const root = document.querySelector('jp-ssr-app');
        window.ssrProbes = selectors.map((selector) =>
          document.querySelector(selector),
        );
        window.ssrDeferred = document.querySelector('#deferred-checks input');
        window.ssrDeferredId = window.ssrDeferred?.id;
        window.ssrRelationships = Array.from(
          root.querySelectorAll(identified),
        ).map((node) => [
          node,
          attributes.map((attr) => node.getAttribute(attr)),
        ]);
      },
      {
        selectors: probes.map(({ selector }) => selector),
        attributes: observedAttributes,
        identified: identifiedElements,
      },
    );
    await page.getByRole('button', { name: 'Replay click' }).click();
    await expect(page.locator('#replay-count')).toHaveText('0');
    releaseBundle();

    await expect(page.locator('#hydration-checks')).toHaveAttribute(
      'data-ready',
      'true',
    );
    await expect(page.locator('#render-request')).toHaveText('hydration');
    await expect(page.locator('#replay-count')).toHaveText('1');
    const replaced = await page.evaluate(
      (selectors) =>
        selectors.flatMap((selector, index) =>
          document.querySelector(selector) === window.ssrProbes[index]
            ? []
            : [selector],
        ),
      probes.map(({ selector }) => selector),
    );
    expect(replaced, 'Server-rendered nodes replaced during hydration').toEqual(
      [],
    );
    const changed = await page.evaluate(
      (attributes) =>
        window.ssrRelationships.flatMap(([node, values]) =>
          node.isConnected &&
          attributes.some(
            (attr, index) => node.getAttribute(attr) !== values[index],
          )
            ? [node.outerHTML.slice(0, 250)]
            : [],
        ),
      observedAttributes,
    );
    expect(
      changed,
      'Server-rendered ID relationships changed during hydration',
    ).toEqual([]);
    await expectIdRelationships(page);

    const initialDialog = page.getByRole('dialog', {
      name: 'Review game notes',
    });
    await initialDialog.getByRole('button', { name: 'Finish review' }).click();
    await expect(initialDialog).toHaveCount(0);
    await expect(
      page.getByLabel('Explicit field', { exact: true }),
    ).toHaveAttribute('id', 'explicit-field');
    await page.getByRole('button', { name: 'Append field' }).click();
    await expect(
      page.getByLabel('Appended field', { exact: true }),
    ).toHaveAttribute('id', /^jp-input-.+-c-\d+$/);
    await page.getByRole('button', { name: 'Hydrate deferred field' }).click();
    await expect(page.locator('#deferred-count')).toHaveText('1');
    expect(
      await page.evaluate(
        () =>
          window.ssrDeferred instanceof HTMLInputElement &&
          window.ssrDeferred ===
            document.querySelector('#deferred-checks input') &&
          window.ssrDeferred.id === window.ssrDeferredId,
      ),
    ).toBe(true);
    await expectIdRelationships(page);

    for (const { area, check } of checks) {
      try {
        await check(page);
      } catch (error) {
        throw new Error(`Hydrated SSR fixture ${area} failed`, {
          cause: error,
        });
      }
    }
    expect(errors).toEqual([]);
  } catch (error) {
    releaseBundle();
    await writeFile(
      path.join(diagnostics, `${name}-browser-errors.json`),
      JSON.stringify(errors, null, 2),
    );
    await page
      .screenshot({
        path: path.join(diagnostics, `${name}.png`),
        timeout: 3000,
      })
      .catch(() => undefined);
    throw error;
  } finally {
    await context.close();
  }

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
  });
  try {
    mobile.on('pageerror', (error) => errors.push(error.message));
    mobile.on('console', (message) => {
      if (hydrationDiagnostic.test(message.text())) errors.push(message.text());
    });
    await mobile.goto(`${url}/?fixture=mobile`);
    await expect(mobile.locator('#hydration-checks')).toHaveAttribute(
      'data-ready',
      'true',
    );
    await expect(
      mobile.locator('jp-ssr-shell jp-app-shell aside'),
    ).toHaveAttribute('inert', '');
    expect(errors).toEqual([]);
  } finally {
    await mobile.close();
  }
}

export async function checkSsrRuntime(
  serverEntry,
  diagnostics,
  probes,
  checks,
) {
  const browsers = (process.env.CONSUMER_BROWSERS || 'chromium').split(',');
  if (browsers.some((name) => !Object.hasOwn(engines, name)))
    throw new Error('Unknown CONSUMER_BROWSERS engine');

  await mkdir(diagnostics, { recursive: true });
  const server = spawn(process.execPath, [await realpath(serverEntry)], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const stopped = once(server, 'close');
  let stdout = '';
  let stderr = '';
  server.stderr.setEncoding('utf8').on('data', (data) => (stderr += data));

  try {
    const url = await new Promise((resolve, reject) => {
      const timeout = setTimeout(
        () => reject(new Error('Angular SSR server did not start')),
        15_000,
      );
      stopped.then(([code]) => {
        clearTimeout(timeout);
        reject(new Error(`Angular SSR server exited with code ${code}`));
      }, reject);
      server.stdout.setEncoding('utf8').on('data', (data) => {
        stdout += data;
        const port = /JP_SSR_PORT=(\d+)\s/.exec(stdout)?.[1];
        if (port) {
          clearTimeout(timeout);
          resolve(`http://127.0.0.1:${port}`);
        }
      });
    });

    const initial = await expectRequest(url, 'initial');
    const concurrent = await Promise.all([
      expectRequest(url, 'warm-a'),
      expectRequest(url, 'warm-b'),
    ]);
    for (const count of concurrent) expect(count).toBe(initial);
    const outcomes = [];
    for (const name of browsers) {
      const browser = await engines[name].launch();
      try {
        await checkBrowser(browser, url, probes, checks, diagnostics, name);
        outcomes.push({ name, passed: true, existingExports: probes.length });
      } finally {
        await browser.close();
      }
    }
    expect(stderr).not.toMatch(hydrationDiagnostic);
    return outcomes;
  } finally {
    server.kill();
    await stopped;
    await writeFile(path.join(diagnostics, 'server.log'), stdout + stderr);
  }
}
