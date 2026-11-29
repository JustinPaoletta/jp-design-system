import {
  afterNextRender,
  type ApplicationConfig,
  Component,
  DOCUMENT,
  inject,
  REQUEST,
  signal,
} from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { JpInput } from '@jp-design-system/ui';
/* Fixture imports */

export const fixtureConfig: ApplicationConfig = {
  providers: [provideRouter([]), provideClientHydration()],
};

@Component({
  selector: 'jp-ssr-app',
  imports: [JpInput /* Fixture components */],
  template: `
    <header id="hydration-checks" [attr.data-ready]="ready()">
      <h1>SSR package fixture</h1>
      <p id="render-request">{{ request }}</p>
      <jp-input label="Generated field one" hint="First field hint" />
      <jp-input label="Generated field two" hint="Second field hint" />
      <jp-input
        id="explicit-field"
        label="Explicit field"
        hint="Explicit field hint"
      />
      <button type="button" (click)="replays.update(increment)">
        Replay click
      </button>
      <output id="replay-count">{{ replays() }}</output>
      <button type="button" (click)="appended.set(true)">Append field</button>
      @if (appended()) {
        <jp-input label="Appended field" hint="Appended field hint" />
      }
    </header>
    @defer (hydrate on interaction) {
      <section id="deferred-checks">
        <jp-input label="Deferred field" hint="Deferred field hint" />
        <button type="button" (click)="deferredClicks.update(increment)">
          Hydrate deferred field
        </button>
        <output id="deferred-count">{{ deferredClicks() }}</output>
      </section>
    }
    <!-- Fixture sections -->
  `,
})
export class FixtureApp {
  readonly ready = signal(false);
  readonly appended = signal(false);
  readonly replays = signal(0);
  readonly deferredClicks = signal(0);
  readonly increment = (count: number) => count + 1;
  readonly request =
    new URL(
      inject(REQUEST)?.url ??
        inject(DOCUMENT).location?.href ??
        'http://127.0.0.1',
    ).searchParams.get('fixture') ?? 'default';

  constructor() {
    afterNextRender(() => this.ready.set(true));
  }
}
