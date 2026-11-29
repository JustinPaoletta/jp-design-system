import { computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test';

import { JpSearchField } from '../search-field/search-field';
import {
  JpIcon,
  JP_ICON_PATHS,
  type JpIconName,
  type JpIconVariant,
} from './icon';
import { JpIconPlayground } from './icon-playground';

const iconNames = (Object.keys(JP_ICON_PATHS) as JpIconName[]).sort();
const variants: JpIconVariant[] = [
  'outline',
  'soft-outline',
  'solid',
  'two-tone',
];

const meta: Meta<JpIcon> = {
  title: 'Primitives/Foundations/Icon',
  component: JpIcon,
  parameters: { layout: 'padded' },
  args: { name: 'check', label: 'Complete', size: 'lg' },
  argTypes: {
    name: { control: 'select', options: iconNames },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    variant: { control: 'select', options: variants },
    accentColor: { control: 'color' },
  },
};
export default meta;
type Story = StoryObj<JpIcon>;
export const Default: Story = {};
export const Decorative: Story = { args: { label: '' } };
export const Play: Story = { args: { name: 'play', label: 'Play' } };
export const Pause: Story = { args: { name: 'pause', label: 'Pause' } };

export const Playground: Story = {
  decorators: [moduleMetadata({ imports: [JpIconPlayground] })],
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  render: () => ({ template: '<jp-icon-playground />' }),
};

const initialPreviewColor = '#7CA7FF'; // jp-allow-color-literal
const overridePreviewColor = '#54B988'; // jp-allow-color-literal

export const PlaygroundInteractions: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const gallery = within(
      canvas.getByRole('group', { name: 'Icons to preview' }),
    );
    const calendar = gallery.getByRole('button', { name: 'Calendar' });
    const search = gallery.getByRole('button', { name: 'Search' });
    const calendarTone = () => calendar.querySelector('.secondary-tone');
    const toolbarTone = () =>
      canvas
        .getByRole('group', { name: 'Toolbar preview' })
        .querySelectorAll('.secondary-tone')[1];
    const hex = () => canvas.getByRole('textbox', { name: 'Hex' });

    await expect(calendar).toHaveAttribute('aria-pressed', 'true');
    await expect(hex()).toHaveValue(initialPreviewColor);
    await expect(calendarTone()).toHaveStyle({ color: initialPreviewColor });
    await expect(toolbarTone()).toHaveStyle({ color: initialPreviewColor });

    const searchTone = search.querySelector('.secondary-tone');
    if (!searchTone) throw new Error('Expected the Search second tone');
    const themeColor = getComputedStyle(searchTone).color;
    await fireEvent.input(hex(), { target: { value: overridePreviewColor } });
    await waitFor(() =>
      expect(calendarTone()).toHaveStyle({ color: overridePreviewColor }),
    );
    await expect(toolbarTone()).toHaveStyle({ color: overridePreviewColor });
    await expect(searchTone).toHaveStyle({ color: themeColor });

    await fireEvent.input(hex(), { target: { value: '#broken' } });
    await waitFor(() => expect(hex()).toHaveAttribute('aria-invalid', 'true'));
    await expect(calendarTone()).toHaveStyle({ color: overridePreviewColor });

    await userEvent.click(search);
    await expect(
      canvas.getByRole('radio', { name: 'Use theme accent' }),
    ).toBeChecked();
    await userEvent.click(calendar);
    await expect(hex()).toHaveValue(overridePreviewColor);

    await userEvent.click(canvas.getByText('Solid'));
    await expect(calendar.querySelector('svg')).toHaveAttribute(
      'data-variant',
      'solid',
    );
    await expect(calendar.querySelector('path')).toHaveAttribute(
      'fill',
      'currentColor',
    );
    await userEvent.click(canvas.getByText('Soft outline'));
    await expect(calendar.querySelector('svg')).toHaveAttribute(
      'stroke-width',
      '1.65',
    );
    await userEvent.click(canvas.getByText('Two-tone'));
    await expect(hex()).toHaveValue(overridePreviewColor);
    const hue = canvas.getByRole('slider', { name: 'Hue' });
    await fireEvent.input(hue, { target: { value: '300' } });
    await waitFor(() => expect(hex()).not.toHaveValue(overridePreviewColor));

    await userEvent.click(
      canvas.getByRole('button', { name: 'Reset to theme' }),
    );
    await expect(
      canvas.getByRole('radio', { name: 'Use theme accent' }),
    ).toBeChecked();
    await expect(calendarTone()).toHaveStyle({ color: themeColor });
  },
};

export const Catalog: Story = {
  decorators: [moduleMetadata({ imports: [FormsModule, JpSearchField] })],
  parameters: { controls: { include: ['size', 'variant', 'accentColor'] } },
  render: ({ size, variant, accentColor }) => {
    const query = signal('');
    const matches = computed(() => {
      const search = query().trim().toLowerCase().replace(/\s+/g, '-');
      return iconNames.filter((name) => name.includes(search));
    });
    return {
      props: { matches, query, size, variant, accentColor },
      template: `
      <div class="catalog-search">
        <jp-search-field
          label="Find an icon"
          placeholder="Search by name"
          [ngModel]="query()"
          (ngModelChange)="query.set($event)"
        />
      </div>
      <p class="catalog-count" role="status">
        {{ matches().length }} matching {{ matches().length === 1 ? 'icon' : 'icons' }}
      </p>
      <ul class="icon-catalog" role="list" aria-label="Built-in JP glyphs">
        @for (name of matches(); track name) {
          <li>
            <jp-icon [name]="name" [size]="size" [variant]="variant ?? 'outline'" [accentColor]="accentColor ?? null" />
            <code>{{ name }}</code>
          </li>
        }
      </ul>
    `,
      styles: [
        `
        .catalog-search {
          max-inline-size: 24rem;
        }
        .catalog-count {
          color: var(--jp-color-text-secondary);
          margin-block: var(--jp-space-sm);
        }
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
    };
  },
};

export const CatalogSearch: Story = {
  ...Catalog,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const search = canvas.getByRole('searchbox', { name: 'Find an icon' });
    await expect(canvas.getAllByRole('listitem')).toHaveLength(
      iconNames.length,
    );

    await userEvent.type(search, 'Map pin');
    await expect(canvas.getByRole('listitem')).toHaveTextContent('map-pin');
    await expect(canvas.getByRole('status')).toHaveTextContent(
      '1 matching icon',
    );

    await userEvent.clear(search);
    await userEvent.type(search, 'unlisted glyph');
    await expect(canvas.queryByRole('listitem')).toBeNull();
    await expect(canvas.getByRole('status')).toHaveTextContent(
      '0 matching icons',
    );
  },
};

export const CatalogGeometry: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => ({
    props: { iconNames, variants },
    template: `
      @for (variant of variants; track variant) {
        <div>
          @for (name of iconNames; track name) {
            <jp-icon [name]="name" [variant]="variant" size="sm" [attr.data-name]="name" />
          }
        </div>
      }
    `,
  }),
  play: async ({ canvasElement }) => {
    const icons = Array.from(
      canvasElement.querySelectorAll<SVGSVGElement>('jp-icon[data-name] svg'),
    );
    await expect(icons).toHaveLength(iconNames.length * variants.length);

    const invalid = icons.filter((svg) => {
      const paths = Array.from(svg.querySelectorAll('path'));
      const expected = svg.dataset['variant'] === 'two-tone' ? 2 : 1;
      return (
        paths.length !== expected ||
        paths.some((path) => {
          const { x, y, width, height } = path.getBBox();
          const style = getComputedStyle(path);
          const margin =
            style.stroke === 'none'
              ? 0
              : Number.parseFloat(style.strokeWidth) / 2;
          return (
            (width === 0 && height === 0) ||
            x < margin ||
            y < margin ||
            x + width > 16 - margin ||
            y + height > 16 - margin
          );
        })
      );
    });
    await expect(
      invalid.map((svg) => [
        svg.parentElement?.dataset['name'],
        svg.dataset['variant'],
      ]),
    ).toEqual([]);
  },
};

const directionSamples = [
  { name: 'arrow-start', mirrors: true },
  { name: 'arrow-end', mirrors: true },
  { name: 'chevron-start', mirrors: true },
  { name: 'chevron-end', mirrors: true },
  { name: 'chevrons-end', mirrors: true },
  { name: 'log-out', mirrors: true },
  { name: 'undo', mirrors: true },
  { name: 'skip-next', mirrors: false },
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
