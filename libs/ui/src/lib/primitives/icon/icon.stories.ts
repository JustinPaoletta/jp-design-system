import type { Meta, StoryObj } from '@storybook/angular';
import { expect } from 'storybook/test';

import { JpIcon, JP_ICON_PATHS, type JpIconName } from './icon';

const iconNames = (Object.keys(JP_ICON_PATHS) as JpIconName[]).sort();

const meta: Meta<JpIcon> = {
  title: 'Primitives/Foundations/Icon',
  component: JpIcon,
  parameters: { layout: 'padded' },
  args: { name: 'check', label: 'Complete', size: 'lg' },
  argTypes: {
    name: { control: 'select', options: iconNames },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};
export default meta;
type Story = StoryObj<JpIcon>;
export const Default: Story = {};
export const Decorative: Story = { args: { label: '' } };
export const Play: Story = { args: { name: 'play', label: 'Play' } };
export const Pause: Story = { args: { name: 'pause', label: 'Pause' } };

export const Catalog: Story = {
  parameters: { controls: { include: ['size'] } },
  render: ({ size }) => ({
    props: { iconNames, size },
    template: `
      <ul class="icon-catalog" role="list" aria-label="Built-in JP glyphs">
        @for (name of iconNames; track name) {
          <li>
            <jp-icon [name]="name" [size]="size" />
            <code>{{ name }}</code>
          </li>
        }
      </ul>
    `,
    styles: [
      `
        .icon-catalog {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 9rem), 1fr));
          gap: var(--jp-space-sm);
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .icon-catalog li {
          display: grid;
          justify-items: center;
          align-content: center;
          gap: var(--jp-space-xs);
          padding: var(--jp-space-md);
          background: var(--jp-color-surface-subtle);
          border-radius: var(--jp-radius-md);
          text-align: center;
          overflow-wrap: anywhere;
        }
      `,
    ],
  }),
  play: async ({ canvasElement }) => {
    const paths = Array.from(
      canvasElement.querySelectorAll<SVGPathElement>('.icon-catalog path'),
    );
    await expect(paths).toHaveLength(iconNames.length);

    const invalid = paths
      .map((path, index) => {
        const { x, y, width, height } = path.getBBox();
        // Include half of the round 1.5-unit stroke on each side.
        const fits =
          (width > 0 || height > 0) &&
          x >= 0.75 &&
          y >= 0.75 &&
          x + width <= 15.25 &&
          y + height <= 15.25;
        return fits ? null : iconNames[index];
      })
      .filter((name) => name !== null);
    await expect(invalid).toEqual([]);
  },
};

const directionSamples = [
  { name: 'arrow-start', mirrors: true },
  { name: 'arrow-end', mirrors: true },
  { name: 'chevron-start', mirrors: true },
  { name: 'panel-start', mirrors: true },
  { name: 'chevron-right', mirrors: true },
  { name: 'arrow-up', mirrors: false },
  { name: 'sort', mirrors: false },
  { name: 'external-link', mirrors: false },
] satisfies readonly { name: JpIconName; mirrors: boolean }[];

export const Directions: Story = {
  parameters: { controls: { include: [] } },
  render: () => ({
    props: { directionSamples },
    template: `
      <table class="icon-directions" aria-label="JP glyphs in both directions">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Left to right</th>
            <th scope="col">Right to left</th>
          </tr>
        </thead>
        <tbody>
          @for (sample of directionSamples; track sample.name) {
            <tr>
              <th scope="row"><code>{{ sample.name }}</code></th>
              <td dir="ltr"><jp-icon [name]="sample.name" /></td>
              <td dir="rtl"><jp-icon [name]="sample.name" /></td>
            </tr>
          }
        </tbody>
      </table>
    `,
    styles: [
      `
        .icon-directions {
          border-collapse: collapse;
        }
        .icon-directions th,
        .icon-directions td {
          padding: var(--jp-space-sm);
          border-block-end: 1px solid var(--jp-color-border-default);
        }
        .icon-directions th:first-child {
          text-align: start;
        }
        .icon-directions td {
          text-align: center;
        }
      `,
    ],
  }),
  play: async ({ canvasElement }) => {
    const icons = Array.from(
      canvasElement.querySelectorAll<SVGSVGElement>('.icon-directions svg'),
    );
    const transforms = icons.map((icon) => getComputedStyle(icon).transform);
    await expect(transforms).toEqual(
      directionSamples.flatMap(({ mirrors }) => [
        'none',
        mirrors ? 'matrix(-1, 0, 0, 1, 0, 0)' : 'none',
      ]),
    );
  },
};
