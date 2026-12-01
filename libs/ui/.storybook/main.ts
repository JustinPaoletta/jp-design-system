import type { StorybookConfig } from '@storybook/angular';
import { join } from 'node:path';
import type { Configuration } from 'webpack';
import webpack from 'webpack';

function isDefinePlugin(
  plugin: NonNullable<Configuration['plugins']>[number],
): plugin is InstanceType<typeof webpack.DefinePlugin> {
  return (
    Boolean(plugin) &&
    typeof plugin === 'object' &&
    plugin.constructor?.name === 'DefinePlugin' &&
    'definitions' in plugin
  );
}

// Run before Storybook reads the URL, including when Canvas is embedded directly.
function addLegacyRecipeLinks(head: string): string {
  return `${head}
    <script>
      (() => {
        const aliases = new Map([
          ['compositions-save-game-notes--default', 'compositions-save-visit-notes--default'],
          ['compositions-save-game-notes--save-and-retry', 'compositions-save-visit-notes--save-and-retry'],
          ['compositions-save-game-notes--docs', 'compositions-save-visit-notes--docs'],
          ['compositions-refresh-lineup--default', 'compositions-refresh-program-schedule--default'],
          ['compositions-refresh-lineup--refresh-and-retry', 'compositions-refresh-program-schedule--refresh-and-retry'],
          ['compositions-refresh-lineup--docs', 'compositions-refresh-program-schedule--docs'],
        ]);
        const url = new URL(window.location.href);
        let changed = false;
        const path = url.searchParams.get('path');
        const route = path?.match(/^\\/(story|docs)\\/([^/]+)$/);
        if (route && aliases.has(route[2])) {
          url.searchParams.set('path', '/' + route[1] + '/' + aliases.get(route[2]));
          changed = true;
        }
        const id = url.searchParams.get('id');
        if (aliases.has(id)) {
          url.searchParams.set('id', aliases.get(id));
          changed = true;
        }
        if (changed) window.history.replaceState(window.history.state, '', url);
      })();
    </script>`;
}

const config: StorybookConfig = {
  managerHead: addLegacyRecipeLinks,
  previewHead: addLegacyRecipeLinks,
  staticDirs: [
    {
      from: '../../../apps/showcase/public/example-illustrations',
      to: '/example-illustrations',
    },
  ],
  stories: ['../**/*.@(mdx|stories.@(js|jsx|ts|tsx))'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: {
    name: '@storybook/angular',
    options: {},
  },
  // Stock Backgrounds mounts on Docs too. We replace it with a Canvas-only
  // stage tool in manager.ts (see preview.ts for Docs fixed-stage painting).
  features: {
    backgrounds: false,
  },
  webpackFinal: async (webpackConfig: Configuration, options) => {
    // The patched dev middleware serves writeToDisk assets from disk. Storybook
    // otherwise shares this directory across ports, so a live test server can
    // replace another preview's runtime and trigger an endless HMR reload loop.
    if (options.configType === 'DEVELOPMENT' && webpackConfig.output?.path) {
      webpackConfig.output.path = join(
        webpackConfig.output.path,
        `dev-${options.port ?? process.pid}`,
      );
    }

    const definitions: Record<string, unknown> = {};
    const plugins = webpackConfig.plugins ?? [];

    for (const plugin of plugins) {
      if (isDefinePlugin(plugin)) {
        Object.assign(
          definitions,
          plugin.definitions as Record<string, unknown>,
        );
      }
    }

    webpackConfig.plugins = plugins.filter((plugin) => !isDefinePlugin(plugin));

    delete definitions['process.env'];
    for (const key of Object.keys(definitions)) {
      if (key === 'process.env.NODE_ENV' || key.startsWith('process.env.')) {
        delete definitions[key];
      }
    }

    definitions['process.env.NODE_ENV'] = JSON.stringify(
      process.env.NODE_ENV ?? 'development',
    );

    webpackConfig.plugins.push(
      new webpack.DefinePlugin(
        definitions as ConstructorParameters<typeof webpack.DefinePlugin>[0],
      ),
    );

    webpackConfig.ignoreWarnings = [
      ...(webpackConfig.ignoreWarnings ?? []),
      (warning) =>
        typeof warning.message === 'string' &&
        warning.message.includes(
          "Conflicting values for 'process.env.NODE_ENV'",
        ),
    ];

    return webpackConfig;
  },
};

export default config;

// To customize your webpack configuration you can use the webpackFinal field.
// Check https://storybook.js.org/docs/react/builders/webpack#extending-storybooks-webpack-config
// and https://nx.dev/recipes/storybook/custom-builder-configs
