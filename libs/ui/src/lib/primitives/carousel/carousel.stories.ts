import { MUSEUM_ARTWORK } from '../science-museum.example';
import { JpMedia } from '../media/media';
import {
  componentWrapperDecorator,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular';
import { expect, userEvent, within } from 'storybook/test';
import { JpButton } from '../button/button';
import { JpInput } from '../input/input';
import { JpCarousel, JpCarouselSlide } from './carousel';
const meta: Meta<JpCarousel> = {
  title: 'Primitives/Content/Carousel',
  component: JpCarousel,
  decorators: [
    moduleMetadata({
      imports: [JpCarouselSlide, JpButton, JpInput, JpMedia],
    }),
  ],
  parameters: { layout: 'padded' },
  args: {
    id: 'story-guide',
    label: 'Discover Riverbend',
    loop: true,
    autoRotate: false,
    disabled: false,
  },
  render: (args) => ({
    props: {
      ...args,
      detailsOpen: false,
      artwork: MUSEUM_ARTWORK,
    },
    template: `
      <jp-carousel style="max-width:40rem" [id]="id" [label]="label" [autoRotate]="autoRotate" [disabled]="disabled" [loop]="loop">
        <ng-template jpCarouselSlide="access" label="Inside the Planetarium">
          <h2>Inside the Planetarium</h2>
          <jp-media [src]="artwork.planetarium.src" [alt]="artwork.planetarium.alt" [caption]="artwork.planetarium.caption" [aspectRatio]="3 / 2" loading="eager" />
          <p>Take a seat beneath the dome and explore the rings of Saturn.</p>
          <jp-button (click)="detailsOpen=!detailsOpen">{{ detailsOpen ? 'Close show details' : 'Show times' }}</jp-button>
          @if (detailsOpen) {
            <section aria-label="Show times">
              <h3>Saturn and its rings</h3>
              <p>Monday, October 19 at 10:30 a.m. and 3 p.m. The show lasts 35 minutes.</p>
            </section>
          }
        </ng-template>
        <ng-template jpCarouselSlide="priorities" label="Inside the River Lab">
          <h2>Inside the River Lab</h2>
          <jp-media [src]="artwork.riverLab.src" [alt]="artwork.riverLab.alt" [caption]="artwork.riverLab.caption" [aspectRatio]="3 / 2" loading="eager" />
          <p>Guide water around a bend and see where it leaves sand behind.</p>
          <jp-input label="Your visit notes" hint="Record something you observed at the stream table." />
        </ng-template>
        <ng-template jpCarouselSlide="review" label="Meet Maya Chen">
          <h2>Meet Maya Chen</h2>
          <figure style="margin:0;display:grid;gap:var(--jp-space-xs);max-inline-size:20rem">
            <jp-media style="display:block;clip-path:circle(49%)" [src]="artwork.maya.src" [alt]="artwork.maya.alt" [aspectRatio]="1" fit="contain" loading="eager" />
            <figcaption style="font-size:var(--jp-font-size-caption);color:var(--jp-color-text-secondary)">{{ artwork.maya.caption }}</figcaption>
          </figure>
          <p>Maya Chen leads the planetarium shows. Ask at the welcome desk for a step-free route or accessible seat.</p>
        </ng-template>
      </jp-carousel>`,
  }),
};
export default meta;
type Story = StoryObj<JpCarousel>;
export const Default: Story = {};
export const Narrow: Story = {
  decorators: [
    componentWrapperDecorator(
      (story) => `<div style="max-width:20rem">${story}</div>`,
    ),
  ],
};
export const RightToLeft: Story = {
  decorators: [
    componentWrapperDecorator((story) => `<div dir="rtl">${story}</div>`),
  ],
};
export const Bounded: Story = { args: { loop: false } };
export const Disabled: Story = { args: { disabled: true } };
export const RotationOptIn: Story = {
  args: { autoRotate: true },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(
      await c.findByRole('button', { name: 'Pause rotation' }),
    );
    await expect(
      c.getByRole('button', { name: 'Start rotation' }),
    ).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(
      c.getByRole('button', { name: 'Pause rotation' }),
    ).toHaveFocus();
    await userEvent.click(c.getByRole('button', { name: 'Pause rotation' }));
    await expect(
      c.getByRole('button', { name: 'Start rotation' }),
    ).toBeVisible();
  },
};
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(
      c.getByRole('heading', { name: 'Inside the Planetarium' }),
    ).toBeVisible();
    await expect(
      c.queryByRole('button', { name: 'Show times', hidden: false }),
    ).toBeVisible();
    await userEvent.click(c.getByRole('button', { name: 'Show times' }));
    await expect(c.getByRole('region', { name: 'Show times' })).toBeVisible();
    await userEvent.click(
      c.getByRole('button', { name: 'Close show details' }),
    );
    await expect(c.queryByRole('region', { name: 'Show times' })).toBeNull();
    await userEvent.click(c.getByRole('button', { name: 'Next slide' }));
    await expect(
      c.getByRole('heading', { name: 'Inside the River Lab' }),
    ).toBeVisible();
    await expect(c.queryByRole('button', { name: 'Show times' })).toBeNull();
    const viewport = canvasElement.querySelector<HTMLElement>('.viewport');
    viewport?.focus();
    await userEvent.keyboard('{End}');
    await expect(
      c.getByRole('heading', { name: 'Meet Maya Chen' }),
    ).toBeVisible();
    await userEvent.keyboard('{Home}');
    await expect(
      c.getByRole('heading', { name: 'Inside the Planetarium' }),
    ).toBeVisible();
  },
};
