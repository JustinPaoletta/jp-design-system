import type { Meta, StoryObj } from '@storybook/angular';
import { expect } from 'storybook/test';
import {
  JP_FONT_WEIGHTS,
  JP_TEXT_SIZES,
  JP_TEXT_TAGS,
  JP_TEXT_TONES,
} from '../shared/primitive-types';
import { JpText } from './text';

const meta: Meta<JpText> = {
  title: 'Primitives/Typography/Text',
  component: JpText,
  render: (args) => ({
    props: {
      ...args,
      asTag: args.as,
    },
    template: `
      <style>
        .jp-text-story__frame {
          box-sizing: border-box;
          display: grid;
          gap: var(--jp-space-xs);
          width: 100%;
          max-width: calc(var(--jp-space-3xl) * 5);
          min-width: 0;
          padding: var(--jp-space-sm);
          border: 1px dashed var(--jp-color-border-default);
          border-radius: var(--jp-radius-md);
          background: var(--jp-color-surface-sunken);
        }

        .jp-text-story__hint {
          color: var(--jp-color-foreground-secondary);
          font: var(--jp-font-label-sm);
          letter-spacing: var(--jp-font-letter-spacing-wide);
        }

        .jp-text-story__sample {
          box-sizing: border-box;
          min-width: 0;
          width: 100%;
          min-height: calc(var(--jp-space-3xl) + var(--jp-space-md) / 2);
          display: flex;
          align-items: center;
          padding: var(--jp-space-sm);
          border: 1px solid var(--jp-color-border-default);
          border-radius: var(--jp-radius-md);
          background: var(--jp-color-surface-raised);
        }

        .jp-text-story__sample > jp-text {
          min-width: 0;
          max-width: 100%;
          flex: 1 1 auto;
        }
      </style>

      <div class="jp-text-story__frame">
        <div class="jp-text-story__hint">
          Body copy typography. as sets the semantic tag — span, small, strong, em, and label stay inline within a line. truncate clips to one line with an ellipsis when the container is narrower than the text.
        </div>
        <div class="jp-text-story__sample">
          <jp-text [as]="asTag" [size]="size" [tone]="tone" [weight]="weight" [truncate]="truncate" [mono]="mono">
            On October 19, 2026, visitors explored the Planetarium, River Lab, and Light Lab.
          </jp-text>
        </div>
      </div>
    `,
  }),
  argTypes: {
    as: {
      control: 'select',
      options: JP_TEXT_TAGS,
    },
    size: {
      control: 'select',
      options: JP_TEXT_SIZES,
    },
    tone: {
      control: 'select',
      options: JP_TEXT_TONES,
    },
    weight: {
      control: 'select',
      options: JP_FONT_WEIGHTS,
    },
    truncate: {
      control: 'boolean',
    },
    mono: {
      control: 'boolean',
    },
  },
  args: {
    as: 'p',
    size: 'body',
    tone: 'primary',
    weight: 'regular',
    truncate: false,
    mono: false,
  },
};

export default meta;
type Story = StoryObj<JpText>;

function resolveExpectedTag(value: unknown): (typeof JP_TEXT_TAGS)[number] {
  if (
    typeof value === 'string' &&
    (JP_TEXT_TAGS as readonly string[]).includes(value)
  ) {
    return value as (typeof JP_TEXT_TAGS)[number];
  }

  return 'p';
}

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const root = canvasElement.querySelector(
      `${resolveExpectedTag(args.as)}.jp-text__root`,
    );
    await expect(root).toBeTruthy();
  },
};

/** The three body sizes stacked for comparison. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <style>
        .jp-text-story__scale {
          display: grid;
          gap: var(--jp-space-sm);
          max-width: calc(var(--jp-space-3xl) * 6);
          padding: var(--jp-space-lg);
          border: 1px dashed var(--jp-color-border-default);
          border-radius: var(--jp-radius-md);
          background: var(--jp-color-surface-sunken);
        }
      </style>

      <div class="jp-text-story__scale">
        <jp-text size="body-lg">Explore Discovery Day at Riverbend Science Museum.</jp-text>
        <jp-text size="body">The museum recorded 784 check-ins across nine programs and the galleries.</jp-text>
        <jp-text size="caption">October 19, 2026 · Riverbend Science Museum · St. Petersburg, Florida</jp-text>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const items = canvasElement.querySelectorAll('.jp-text__root');
    await expect(items.length).toBe(3);
  },
};

/** Tonal treatments from primary through disabled. */
export const Tones: Story = {
  render: () => ({
    template: `
      <style>
        .jp-text-story__tones {
          display: grid;
          gap: var(--jp-space-sm);
          max-width: calc(var(--jp-space-3xl) * 6);
          padding: var(--jp-space-lg);
          border: 1px dashed var(--jp-color-border-default);
          border-radius: var(--jp-radius-md);
          background: var(--jp-color-surface-sunken);
        }
      </style>

      <div class="jp-text-story__tones">
        <jp-text tone="primary">Discovery Day recorded 784 check-ins.</jp-text>
        <jp-text tone="secondary">Maya Chen leads the Saturn shows at 10:30 a.m. and 3 p.m.</jp-text>
        <jp-text tone="muted">Visit summary · October 19, 2026.</jp-text>
        <jp-text tone="disabled">Last season is archived.</jp-text>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const items = canvasElement.querySelectorAll('.jp-text__root');
    await expect(items.length).toBe(4);
  },
};

/** Truncation clips overflow to a single line with an ellipsis. */
export const Truncated: Story = {
  args: {
    truncate: true,
  },
  render: (args) => ({
    props: { ...args, asTag: args.as },
    template: `
      <style>
        .jp-text-story__frame {
          box-sizing: border-box;
          display: grid;
          gap: var(--jp-space-xs);
          width: 100%;
          max-width: calc(var(--jp-space-3xl) * 4);
          min-width: 0;
          padding: var(--jp-space-sm);
          border: 1px dashed var(--jp-color-border-default);
          border-radius: var(--jp-radius-md);
          background: var(--jp-color-surface-sunken);
        }

        .jp-text-story__hint {
          color: var(--jp-color-foreground-secondary);
          font: var(--jp-font-label-sm);
          letter-spacing: var(--jp-font-letter-spacing-wide);
        }

        .jp-text-story__sample {
          box-sizing: border-box;
          min-width: 0;
          width: 100%;
          padding: var(--jp-space-sm);
          border: 1px solid var(--jp-color-border-default);
          border-radius: var(--jp-radius-md);
          background: var(--jp-color-surface-raised);
        }
      </style>

      <div class="jp-text-story__frame">
        <div class="jp-text-story__hint">
          Container is intentionally narrow — the single line clips with an ellipsis instead of wrapping.
        </div>
        <div class="jp-text-story__sample">
          <jp-text [as]="asTag" [size]="size" [tone]="tone" [weight]="weight" [truncate]="truncate" [mono]="mono">
            Maya Chen led the planetarium shows. Samira Reed ran the stream table, and Eli Torres taught the Light Lab workshops.
          </jp-text>
        </div>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector(
      'jp-text.jp-text--truncate',
    ) as HTMLElement | null;
    await expect(host).toBeTruthy();
    const root = host?.querySelector('.jp-text__root') as HTMLElement | null;
    await expect(root).toBeTruthy();
    await expect(getComputedStyle(root as HTMLElement).textOverflow).toBe(
      'ellipsis',
    );
    await expect(getComputedStyle(root as HTMLElement).whiteSpace).toBe(
      'nowrap',
    );
  },
};
