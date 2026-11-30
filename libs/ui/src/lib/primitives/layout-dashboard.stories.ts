import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { expect } from 'storybook/test';
import { JpBox } from './box/box';
import { JpGrid } from './grid/grid';
import { JpHeading } from './heading/heading';
import { JpInline } from './inline/inline';
import { JpStack } from './stack/stack';
import { JpSurface } from './surface/surface';
import { JpCard } from './card/card';
import { JpText } from './text/text';

const meta: Meta = {
  title: 'Compositions/Layout Dashboard',
  component: JpBox,
  decorators: [
    moduleMetadata({
      imports: [
        JpBox,
        JpStack,
        JpInline,
        JpGrid,
        JpSurface,
        JpCard,
        JpText,
        JpHeading,
      ],
    }),
  ],
  render: () => ({
    template: `
      <style>
        .jp-layout-dashboard-story__header {
          align-items: flex-start;
        }

        .jp-layout-dashboard-story__metric {
          font-size: var(--jp-font-size-display);
          font-weight: var(--jp-font-weight-semibold);
          font-variant-numeric: tabular-nums;
          line-height: var(--jp-font-line-height-tight);
        }
        .jp-layout-dashboard-story__events {
          list-style: none;
          display: grid;
          gap: var(--jp-space-sm);
          padding: 0;
          margin: 0;
        }
        .jp-layout-dashboard-story__events li {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          gap: var(--jp-space-xs) var(--jp-space-md);
        }
        .jp-layout-dashboard-story__events time {
          color: var(--jp-color-text-muted);
          font-size: var(--jp-font-size-caption);
        }
      </style>

      <jp-box padding="lg" maxWidth="wide">
        <jp-stack gap="lg">
          <jp-stack gap="sm" class="jp-layout-dashboard-story__header">
            <jp-inline align="center" gap="sm">
              <jp-heading as="h1">Discovery Day overview</jp-heading>
            </jp-inline>
            <jp-text tone="secondary">Riverbend Science Museum · October 19, 2026</jp-text>

          </jp-stack>

          <jp-grid mode="auto-fit" minColumn="sm" gap="md">
            <jp-surface padding="lg" tone="subtle" border="subtle" elevation="none">
              <jp-stack gap="xs">
                <jp-text as="small" size="caption" tone="muted">Check-ins</jp-text>
                <span class="jp-layout-dashboard-story__metric">784</span>
              </jp-stack>
            </jp-surface>
            <jp-surface padding="lg" tone="subtle" border="subtle" elevation="none">
              <jp-stack gap="xs">
                <jp-text as="small" size="caption" tone="muted">Programs</jp-text>
                <span class="jp-layout-dashboard-story__metric">9</span>
              </jp-stack>
            </jp-surface>
            <jp-surface padding="lg" tone="subtle" border="subtle" elevation="none">
              <jp-stack gap="xs">
                <jp-text as="small" size="caption" tone="muted">Booked out</jp-text>
                <span class="jp-layout-dashboard-story__metric">2</span>
              </jp-stack>
            </jp-surface>
          </jp-grid>

          <jp-grid mode="auto-fit" minColumn="sm" gap="md">
            <jp-card title="Discovery Day highlights">
              <ul class="jp-layout-dashboard-story__events">
                <li>The afternoon Saturn show reached capacity</li>
                <li>Maya Chen welcomed visitors to the Planetarium</li>
                <li>Nine programs ran across three rooms</li>
              </ul>
            </jp-card>
            <jp-card title="Visitor activity">
              <p>Check-ins peaked in the early afternoon.</p>
            </jp-card>
          </jp-grid>

          <jp-card title="Discovery Day at a glance">
            <ul class="jp-layout-dashboard-story__events">
              <li><span>Maya Chen leads the first Saturn show</span><time datetime="2026-10-19T10:30:00-04:00">10:30 a.m.</time></li>
              <li><span>Samira Reed opens the River Lab</span><time datetime="2026-10-19">11 a.m.</time></li>
              <li><span>The museum closes</span><time datetime="2026-10-19">Final</time></li>
            </ul>
          </jp-card>
        </jp-stack>
      </jp-box>
    `,
  }),
};

export default meta;

type Story = StoryObj;

export const Dashboard: Story = {
  play: async ({ canvasElement }) => {
    const dashboardHeading = canvasElement.querySelector('h1.jp-heading__root');
    await expect(dashboardHeading).toBeTruthy();
    const grids = canvasElement.querySelectorAll('.jp-grid__root');
    await expect(grids.length).toBeGreaterThan(1);
    const cards = canvasElement.querySelectorAll('jp-card');
    await expect(cards.length).toBe(3);
  },
};
