import { MUSEUM_ARTWORK } from '../science-museum.example';
import { JpMedia } from '../media/media';
import {
  componentWrapperDecorator,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular';
import { expect, waitFor, within } from 'storybook/test';
import { JpAvatar } from './avatar';

const illustrationCaption = componentWrapperDecorator(
  (story) =>
    `<div style="max-width:40rem">${story}<p style="font-size:var(--jp-font-size-caption);color:var(--jp-color-text-muted)">AI-generated staff illustrations.</p></div>`,
);

const meta: Meta<JpAvatar> = {
  title: 'Primitives/Identity/Avatar',
  component: JpAvatar,
  parameters: { layout: 'padded' },
  args: { name: 'Maya Chen' },
};
export default meta;
type Story = StoryObj<JpAvatar>;
export const Default: Story = {};
export const BrokenImage: Story = {
  args: { src: 'data:image/png;base64,broken' },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('img')).toBeNull());
    await expect(
      within(canvasElement).getByRole('img', { name: 'Maya Chen' }),
    ).toHaveTextContent('MC');
  },
};
export const Illustration: Story = {
  decorators: [illustrationCaption],
  args: { src: MUSEUM_ARTWORK.maya.src, size: 'lg' },
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector('img')).toHaveClass('loaded'),
    );
    const img = canvasElement.querySelector('img') as HTMLImageElement;
    await expect(img.naturalWidth).toBeGreaterThan(0);
    await expect(getComputedStyle(img).objectFit).toBe('cover');
    await expect(
      within(canvasElement).getByRole('img', { name: 'Maya Chen' }),
    ).not.toHaveAttribute('aria-busy');
  },
};
export const IllustrationSizes: Story = {
  decorators: [illustrationCaption],
  render: () => ({
    props: { artwork: MUSEUM_ARTWORK.maya },
    template: `<div style="display:flex;align-items:center;gap:var(--jp-space-md)">
      <jp-avatar name="Maya Chen" [src]="artwork.src" size="sm" />
      <jp-avatar name="Maya Chen" [src]="artwork.src" />
      <jp-avatar name="Maya Chen" [src]="artwork.src" size="lg" />
    </div>`,
  }),
};

export const StaffPortraits: Story = {
  decorators: [illustrationCaption, moduleMetadata({ imports: [JpMedia] })],
  render: () => ({
    props: {
      staff: [
        { name: 'Maya Chen', ...MUSEUM_ARTWORK.maya },
        { name: 'Samira Reed', ...MUSEUM_ARTWORK.samira },
        { name: 'Eli Torres', ...MUSEUM_ARTWORK.eli },
      ],
    },
    template: `
      <section aria-label="Museum staff portraits" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(12rem,1fr));gap:var(--jp-space-lg)">
        @for (person of staff; track person.name) {
          <div style="display:grid;gap:var(--jp-space-md)">
            <figure style="margin:0;display:grid;gap:var(--jp-space-xs)">
              <jp-media [src]="person.src" [alt]="person.alt" [aspectRatio]="1" loading="eager" style="display:block;clip-path:circle(49%)" />
              <figcaption style="font-size:var(--jp-font-size-caption);color:var(--jp-color-text-secondary)">{{ person.name }}</figcaption>
            </figure>
            <div style="display:flex;align-items:center;gap:var(--jp-space-md)">
              <jp-avatar [name]="person.name" [src]="person.src" size="sm" />
              <jp-avatar [name]="person.name" [src]="person.src" />
              <jp-avatar [name]="person.name" [src]="person.src" size="lg" />
            </div>
          </div>
        }
      </section>
    `,
  }),
};
