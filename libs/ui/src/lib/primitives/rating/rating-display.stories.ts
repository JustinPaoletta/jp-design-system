import type { Meta, StoryObj } from '@storybook/angular';
import { JpRatingDisplay } from './rating-display';

const meta: Meta<JpRatingDisplay> = {
  title: 'Primitives/Data Display/Rating Display',
  component: JpRatingDisplay,
  parameters: { layout: 'padded' },
  args: { label: 'Visitor rating', value: 3.5, max: 5 },
};

export default meta;
type Story = StoryObj<JpRatingDisplay>;

export const Fractional: Story = {};
export const NotRated: Story = { args: { value: null } };
export const RightToLeft: Story = {
  args: { label: 'تقييم المشجعين', valueText: '٣٫٥ من ٥ نجوم' },
  render: (args) => ({
    props: args,
    template: `
      <div dir="rtl" lang="ar">
        <jp-rating-display [label]="label" [value]="value" [max]="max" [valueText]="valueText" />
      </div>
    `,
  }),
};
