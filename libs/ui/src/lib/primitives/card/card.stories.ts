import { MUSEUM_ARTWORK } from '../science-museum.example';
import { JpMedia } from '../media/media';
import { Component, input, signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { expect, userEvent, within } from 'storybook/test';
import { JpBadge } from '../badge/badge';
import { JpButton } from '../button/button';
import { JpCard } from './card';

@Component({
  selector: 'jp-card-reference',
  imports: [JpCard, JpBadge, JpButton, JpMedia],
  styleUrl: './card.stories.scss',
  template: `
    <div class="card-stage">
      <jp-card [title]="title()">
        <jp-badge jpCardHeader tone="neutral" size="sm">Oct 19</jp-badge>
        <jp-media
          [src]="artwork.src"
          [alt]="artwork.alt"
          [caption]="artwork.caption"
          [aspectRatio]="4 / 3"
          loading="eager"
        />
        <p class="event-date">October 19, 2026 · Riverbend Science Museum</p>
        <dl class="visit-stats" aria-label="Discovery Day at a glance">
          <div class="team winner">
            <dt>Galleries <span>Check-ins</span></dt>
            <dd>470</dd>
          </div>
          <div class="team">
            <dt>Labs <span>Check-ins</span></dt>
            <dd>314</dd>
          </div>
        </dl>
        <p class="event-summary">
          Explore Saturn under the dome, then build a river bend in the River
          Lab.
        </p>
        <div jpCardActions class="visit-actions">
          <jp-button [disabled]="saved()" (click)="saved.set(true)">
            {{ saved() ? 'Visit saved' : 'Save visit' }}
          </jp-button>
          <span role="status">{{
            saved() ? 'Saved to your visit notes.' : 'Open 10 a.m. to 6 p.m.'
          }}</span>
        </div>
      </jp-card>
    </div>
  `,
})
class CardReferenceStory {
  readonly artwork = MUSEUM_ARTWORK.planetarium;
  readonly title = input('Discovery Day');
  readonly saved = signal(false);
}

const meta: Meta<JpCard> = {
  title: 'Primitives/Layout/Card',
  component: JpCard,
  decorators: [moduleMetadata({ imports: [JpButton, CardReferenceStory] })],
  parameters: { layout: 'padded' },
  args: { title: 'Discovery Day' },
  render: (args) => ({
    props: args,
    template: `<jp-card-reference [title]="title" />`,
  }),
};
export default meta;
type Story = StoryObj<JpCard>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('heading', { name: 'Discovery Day' }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('button', { name: 'Save visit' }),
    ).toBeEnabled();
  },
};

export const Saved: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Save visit' }));
    await expect(
      canvas.getByRole('button', { name: 'Visit saved' }),
    ).toBeDisabled();
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Saved to your visit notes.',
    );
  },
};

export const Plain: Story = {
  args: { title: 'Discovery Day' },
  render: (args) => ({
    props: args,
    template: `<div style="max-inline-size: 32rem; margin: var(--jp-space-lg) auto"><jp-card [title]="title"><p>Visit the Planetarium, River Lab, and Light Lab on October 19. Nine programs run between 10:30 a.m. and 4:30 p.m.</p></jp-card></div>`,
  }),
};

export const LongContent: Story = {
  args: {
    title: 'Make the most of Discovery Day',
  },
  render: (args) => ({
    props: args,
    template: `<div style="max-inline-size: 32rem; margin: var(--jp-space-lg) auto"><jp-card [title]="title"><p>Start in the Planetarium. Maya Chen explains how billions of pieces of ice and rock form Saturn’s rings.</p><p>Visit the River Lab to watch moving water reshape a miniature riverbed. In the Light Lab, use a prism to split a beam of light into a spectrum.</p></jp-card></div>`,
  }),
};
