import { execFileSync } from 'node:child_process';
import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  writeFile,
} from 'node:fs/promises';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkSsrRuntime } from './consumer-ssr-runtime.mjs';
import { publicClasses } from './qa/check-api-readiness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(root, 'package.json'));
const output = path.join(root, 'dist/packages');
const source = path.join(root, 'tools/fixtures/consumer-ssr');
const temporary = await mkdtemp(path.join(os.tmpdir(), 'jp-consumer-ssr-'));
const appSource = path.join(temporary, 'src');
const report = { passed: false };
const json = (filename, value) =>
  writeFile(
    path.join(temporary, filename),
    `${JSON.stringify(value, null, 2)}\n`,
  );

function run(command, args) {
  execFileSync(command, args, {
    cwd: temporary,
    env: { ...process.env, CI: 'true', NG_CLI_ANALYTICS: 'false' },
    stdio: 'inherit',
  });
}

try {
  const files = await readdir(path.join(source, 'cases'));
  const areas = files
    .filter((file) => file.endsWith('.ts'))
    .map((file) => file.slice(0, -3))
    .sort();
  if (
    files.some(
      (file) =>
        /\.(json|mjs)$/.test(file) &&
        !areas.includes(file.replace(/\.[^.]+$/, '')),
    )
  )
    throw new Error(
      'SSR fixture manifest or browser check has no matching component',
    );

  const probes = [];
  const checks = [];
  const imports = [];
  const components = [];
  const sections = [];
  const selectors = new Set();
  const uncovered = new Set(
    publicClasses(path.join(root, 'libs/ui/src/index.ts'), {
      renderableOnly: true,
    }).map(({ name }) => name),
  );

  await mkdir(path.join(appSource, 'cases'), { recursive: true });
  for (const area of areas) {
    if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(area))
      throw new Error(`Invalid SSR fixture filename: ${area}`);
    imports.push(
      `import { Fixture as Case${imports.length} } from './cases/${area}';`,
    );
    components.push(`Case${components.length}`);
    sections.push(`<jp-ssr-${area} />`);
    const manifest = JSON.parse(
      await readFile(path.join(source, 'cases', `${area}.json`), 'utf8'),
    );
    if (!Array.isArray(manifest) || !manifest.length)
      throw new Error(`SSR case manifest for ${area} has no coverage`);
    for (const probe of manifest) {
      if (!uncovered.delete(probe.name))
        throw new Error(
          `Unexpected or duplicate SSR fixture export: ${probe.name}`,
        );
      if (
        typeof probe.selector !== 'string' ||
        !probe.selector.trim() ||
        selectors.has(probe.selector) ||
        (!(typeof probe.text === 'string' && probe.text.trim()) &&
          !(
            typeof probe.attribute?.name === 'string' &&
            typeof probe.attribute?.value === 'string'
          ))
      )
        throw new Error(
          `SSR fixture for ${probe.name} needs a distinct selector and a text or attribute assertion`,
        );
      selectors.add(probe.selector);
      probes.push(probe);
    }
    if (files.includes(`${area}.mjs`)) {
      const { check } = await import(
        pathToFileURL(path.join(source, 'cases', `${area}.mjs`))
      );
      if (typeof check !== 'function')
        throw new Error(`SSR fixture ${area} must export check(page)`);
      checks.push({ area, check });
    }
    await cp(
      path.join(source, 'cases', `${area}.ts`),
      path.join(appSource, 'cases', `${area}.ts`),
    );
  }
  if (uncovered.size)
    throw new Error(`Missing SSR fixtures: ${[...uncovered].join(', ')}`);
  report.exports = [...probes.map(({ name }) => name)].sort();

  const { version } = JSON.parse(
    await readFile(path.join(output, 'ui/package.json'), 'utf8'),
  );
  const archiveDirectory = path.join(output, 'archives', version);
  const { archives } = JSON.parse(
    await readFile(path.join(archiveDirectory, 'manifest.json'), 'utf8'),
  );
  const dependencies = Object.fromEntries(
    [
      '@angular/common',
      '@angular/compiler',
      '@angular/core',
      '@angular/forms',
      '@angular/platform-browser',
      '@angular/platform-server',
      '@angular/router',
      '@angular/ssr',
      'rxjs',
      'tslib',
    ].map((name) => [name, require(`${name}/package.json`).version]),
  );
  report.angular = dependencies['@angular/core'];
  report.archives = archives;
  for (const { name, filename } of archives) {
    await cp(
      path.join(archiveDirectory, filename),
      path.join(temporary, filename),
    );
    dependencies[name] = `file:./${filename}`;
  }
  await json('package.json', {
    name: 'jp-design-system-external-consumer-ssr',
    version: '0.0.0',
    private: true,
    type: 'module',
    dependencies,
    devDependencies: {
      '@types/node': require('@types/node/package.json').version,
    },
  });

  await json('angular.json', {
    version: 1,
    projects: {
      consumer: {
        projectType: 'application',
        root: '',
        sourceRoot: 'src',
        architect: {
          build: {
            builder: '@angular/build:application',
            options: {
              browser: 'src/main.ts',
              server: 'src/main.server.ts',
              ssr: { entry: 'src/server.ts' },
              outputMode: 'server',
              index: 'src/index.html',
              tsConfig: 'tsconfig.json',
              outputPath: 'dist/consumer',
              outputHashing: 'none',
              optimization: { styles: { inlineCritical: false }, fonts: false },
              assets: ['src/image.svg'],
              styles: ['src/styles.css'],
            },
          },
        },
      },
    },
  });
  await json('tsconfig.json', {
    compilerOptions: {
      target: 'ES2022',
      module: 'preserve',
      moduleResolution: 'bundler',
      strict: true,
      experimentalDecorators: true,
      skipLibCheck: true,
      lib: ['ES2022', 'DOM'],
      types: ['node'],
    },
    angularCompilerOptions: { strictTemplates: true },
    files: ['src/main.ts', 'src/main.server.ts', 'src/server.ts'],
  });
  await Promise.all(
    ['main.ts', 'main.server.ts', 'server.ts', 'image.svg'].map((file) =>
      cp(path.join(source, file), path.join(appSource, file)),
    ),
  );
  await cp(
    path.join(source, '../consumer/contracts.ts'),
    path.join(appSource, 'consumer-contracts.ts'),
  );
  await writeFile(
    path.join(appSource, 'app.ts'),
    (await readFile(path.join(source, 'app.ts'), 'utf8'))
      .replace('/* Fixture imports */', imports.join('\n'))
      .replace('/* Fixture components */', `, ${components.join(', ')}`)
      .replace('<!-- Fixture sections -->', sections.join('\n')),
  );
  await writeFile(
    path.join(appSource, 'index.html'),
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>JP package SSR</title><link rel="icon" href="data:,"><base href="/"></head><body><jp-ssr-app></jp-ssr-app></body></html>',
  );
  await writeFile(
    path.join(appSource, 'styles.css'),
    '@import "@jp-design-system/tokens/tokens.css";',
  );

  const install = [
    'install',
    '--ignore-scripts',
    '--no-audit',
    '--no-fund',
    '--registry=https://registry.npmjs.org',
  ];
  try {
    run('npm', [...install, '--offline']);
  } catch {
    run('npm', install);
  }

  // Resolve the compiler from the workspace. Resolve app dependencies from the installed archives.
  const architect = pathToFileURL(
    require.resolve('@angular-devkit/architect'),
  ).href;
  const architectNode = pathToFileURL(
    require.resolve('@angular-devkit/architect/node'),
  ).href;
  const devkit = pathToFileURL(require.resolve('@angular-devkit/core')).href;
  const devkitNode = pathToFileURL(
    require.resolve('@angular-devkit/core/node'),
  ).href;
  await writeFile(
    path.join(temporary, 'build.mjs'),
    `
import { Architect } from ${JSON.stringify(architect)};
import { WorkspaceNodeModulesArchitectHost } from ${JSON.stringify(architectNode)};
import { workspaces } from ${JSON.stringify(devkit)};
import { NodeJsSyncHost } from ${JSON.stringify(devkitNode)};
const host = workspaces.createWorkspaceHost(new NodeJsSyncHost());
const { workspace } = await workspaces.readWorkspace('angular.json', host);
const builderHost = new WorkspaceNodeModulesArchitectHost(workspace, process.cwd());
const resolveBuilder = builderHost.resolveBuilder.bind(builderHost);
builderHost.resolveBuilder = (name) => resolveBuilder(name, ${JSON.stringify(root)});
const run = await new Architect(builderHost).scheduleTarget({project: 'consumer', target: 'build'});
try { if (!(await run.result).success) process.exitCode = 1; }
finally { await run.stop(); }
`,
  );
  run(process.execPath, ['build.mjs']);
  report.runtime = await checkSsrRuntime(
    path.join(temporary, 'dist/consumer/server/server.mjs'),
    path.join(output, 'consumer-ssr'),
    probes,
    checks,
  );
  report.passed = true;
  console.log(
    `Angular ${report.angular} SSR and hydration passed for ${report.exports.length} exports in ${report.runtime.map(({ name }) => name).join(', ')}.`,
  );
} catch (error) {
  report.error = error.message;
  throw error;
} finally {
  if (process.env.KEEP_CONSUMER_SMOKE === '1')
    console.log(`SSR consumer retained for diagnosis: ${temporary}`);
  else await rm(temporary, { recursive: true, force: true });
  await mkdir(output, { recursive: true });
  await writeFile(
    path.join(output, 'consumer-ssr.json'),
    `${JSON.stringify(report, null, 2)}\n`,
  );
}
