import { mergeApplicationConfig } from '@angular/core';
import {
  bootstrapApplication,
  type BootstrapContext,
} from '@angular/platform-browser';
import { provideServerRendering, RenderMode, withRoutes } from '@angular/ssr';
import { FixtureApp, fixtureConfig } from './app';

const config = mergeApplicationConfig(fixtureConfig, {
  providers: [
    provideServerRendering(
      withRoutes([{ path: '**', renderMode: RenderMode.Server }]),
    ),
  ],
});

export default (context: BootstrapContext) =>
  bootstrapApplication(FixtureApp, config, context);
