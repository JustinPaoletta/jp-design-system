import { MUSEUM_ACTIVITY } from '../science-museum.example';
import {
  componentWrapperDecorator,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular';
import { JpCard } from '../card/card';
import { JpTimeline } from './timeline';
const meta: Meta<JpTimeline> = {
  title: 'Primitives/Data Display/Timeline',
  component: JpTimeline,
  decorators: [
    componentWrapperDecorator(
      (story) =>
        `<div style="max-inline-size:32rem;margin:var(--jp-space-lg) auto">${story}</div>`,
    ),
    moduleMetadata({ imports: [JpCard] }),
  ],
  parameters: { layout: 'padded' },
  args: {
    label: 'Inside the Planetarium',
    emptyText: 'No moments in this collection. Add a museum event.',
    events: MUSEUM_ACTIVITY,
  },
  render: (args) => ({
    props: args,
    template: `<jp-card title="Inside the Planetarium"><jp-timeline [label]="label" [events]="events" [emptyText]="emptyText" /></jp-card>`,
  }),
};
export default meta;
type Story = StoryObj<JpTimeline>;
export const Default: Story = {};
export const Empty: Story = {
  args: {
    events: [],
    emptyText: 'No moments in this collection. Add a museum event.',
  },
};
export const Plain: Story = {
  render: (args) => ({
    props: args,
    template: `<jp-timeline [label]="label" [events]="events" />`,
  }),
};
