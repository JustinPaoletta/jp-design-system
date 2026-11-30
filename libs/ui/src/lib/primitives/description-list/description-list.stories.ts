import {
  componentWrapperDecorator,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular';
import { expect, within } from 'storybook/test';
import { JpCard } from '../card/card';
import { JpDescriptionList } from './description-list';

const meta: Meta<JpDescriptionList> = {
  title: 'Primitives/Data Display/Description List',
  component: JpDescriptionList,
  decorators: [
    componentWrapperDecorator(
      (story) =>
        `<div style="max-inline-size:32rem;margin:var(--jp-space-lg) auto">${story}</div>`,
    ),
    moduleMetadata({ imports: [JpCard] }),
  ],
  parameters: { layout: 'padded' },
  args: {
    items: [
      { term: 'Manager', description: 'Devon Brooks' },
      { term: 'Home field', description: 'Riverbend Science Museum' },
      {
        term: 'Discovery Day',
        description: 'October 19, 2026 at Riverbend Science Museum',
      },
      { term: 'Riverbend errors', description: 0 },
    ],
  },
  render: (args) => ({
    props: args,
    template: `<jp-card title="Riverbend Science Museum"><jp-description-list [items]="items" /></jp-card>`,
  }),
};
export default meta;
type Story = StoryObj<JpDescriptionList>;
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('heading', {
        name: 'Riverbend Science Museum',
      }),
    ).toBeVisible();
    await expect(canvasElement.querySelector('dd:last-child')).toBeVisible();
    await expect(
      within(canvasElement).getByText('0', { selector: 'dd' }),
    ).toBeVisible();
  },
};
export const Plain: Story = {
  render: (args) => ({
    props: args,
    template: `<jp-description-list [items]="items" />`,
  }),
};
export const LongContent: Story = {
  args: {
    items: [
      {
        term: 'Museum',
        description: 'Discovery Day',
      },
      {
        term: 'Contact',
        description: 'archive@riverbend.example',
      },
      {
        term: 'Discovery Day field',
        description:
          'Riverbend Science Museum. Doors open at 10 a.m. Eastern time.',
      },
    ],
  },
};
