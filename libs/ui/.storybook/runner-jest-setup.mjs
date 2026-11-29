import { setPostVisit, setPreVisit, setupPage } from '@storybook/test-runner';
import hooks from './test-runner.hooks.ts';

// Load the runner hooks through Jest instead of Storybook's process-wide Node
// loader.
setPreVisit(hooks.preVisit);
setPostVisit(hooks.postVisit);
globalThis.__sbSetupPage = setupPage;
globalThis.__sbCollectCoverage =
  process.env.STORYBOOK_COLLECT_COVERAGE === 'true';
