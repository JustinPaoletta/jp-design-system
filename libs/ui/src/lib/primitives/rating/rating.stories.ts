import { FormsModule } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { expect, userEvent, within } from 'storybook/test';
import { JpRating } from './rating';

const meta: Meta<JpRating> = {
  title: 'Primitives/Controls/Rating',
  component: JpRating,
  decorators: [moduleMetadata({ imports: [FormsModule] })],
  parameters: { layout: 'padded' },
  args: {
    label: 'Ballpark experience',
    hint: 'Select a score for your visit.',
    max: 5,
    clearable: false,
    readonly: false,
    disabled: false,
    required: false,
    error: '',
  },
  render: (args) => ({
    props: { ...args, rating: null as number | null },
    template: `
      <jp-rating
        [label]="label"
        [max]="max"
        [hint]="hint"
        [error]="error"
        [clearable]="clearable"
        [readonly]="readonly"
        [disabled]="disabled"
        [required]="required"
        [(ngModel)]="rating"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<JpRating>;

export const Default: Story = {};
export const Clearable: Story = {
  args: { clearable: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole('radio', { name: '1 star', exact: true });
    first.focus();
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('radio', { name: '5 stars' })).toBeChecked();
    await userEvent.tab();
    await expect(
      canvas.getByRole('button', { name: 'Clear rating' }),
    ).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(first).toHaveFocus();
    await expect(
      canvas.getByRole('radio', { name: '5 stars' }),
    ).not.toBeChecked();
  },
};
export const ReadOnly: Story = {
  args: {
    label: 'Batting practice',
    readonly: true,
    hint: 'Recorded by the scorekeeper.',
  },
  render: (args) => ({
    props: { ...args, rating: 4 },
    template: `
      <jp-rating [label]="label" [hint]="hint" [readonly]="readonly" [ngModel]="rating" />
    `,
  }),
};
export const Disabled: Story = {
  args: { disabled: true, hint: 'Ratings open after the game.' },
};
export const RequiredWithError: Story = {
  args: { required: true, error: 'Select a ballpark rating to continue.' },
};
