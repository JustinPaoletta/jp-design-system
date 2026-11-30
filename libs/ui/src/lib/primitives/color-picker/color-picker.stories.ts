import { FormsModule } from '@angular/forms';
import {
  componentWrapperDecorator,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular';
import { expect, userEvent, within } from 'storybook/test';
import { JpColorPicker, type JpColorPreset } from './color-picker';

const infield = '#C69A54'; // jp-allow-color-literal
const planetariumBlue = '#164BA0'; // jp-allow-color-literal
const presets: readonly JpColorPreset[] = [
  { label: 'Sandstone gold', value: infield },
  { label: 'Planetarium blue', value: planetariumBlue },
  { label: 'Watershed green', value: '#45764A' }, // jp-allow-color-literal
];

const meta: Meta<JpColorPicker> = {
  title: 'Primitives/Controls/Color Picker',
  component: JpColorPicker,
  decorators: [
    moduleMetadata({ imports: [FormsModule] }),
    componentWrapperDecorator(
      (story) =>
        `<div style="inline-size: 18rem; max-inline-size: 100%">${story}</div>`,
    ),
  ],
  render: (args) => ({
    props: { ...args, startingColor: infield },
    template: `
      <jp-color-picker
        [label]="label" [hint]="hint" [presets]="presets"
        [readonly]="readonly" [disabled]="disabled" [(ngModel)]="startingColor"
      />
    `,
  }),
  parameters: { layout: 'padded' },
  args: {
    label: 'Jersey color',
    hint: 'Choose an accent for the exhibit sign.',
    presets,
    disabled: false,
    readonly: false,
  },
};

export default meta;
type Story = StoryObj<JpColorPicker>;

export const Default: Story = {};

export const Open: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Jersey color/ }));
    const panel = canvas.getByRole('dialog', { name: 'Jersey color' });
    await expect(panel).toBeVisible();
    await expect(
      within(panel).getByRole('textbox', { name: 'Hex color' }),
    ).toHaveFocus();
    await expect(
      within(panel).getByRole('slider', { name: 'Hue' }),
    ).toBeVisible();
    await expect(
      within(panel).getByRole('slider', { name: 'Saturation' }),
    ).toBeVisible();
    await expect(
      within(panel).getByRole('slider', { name: 'Lightness' }),
    ).toBeVisible();
  },
};

export const ApplyAndCancel: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /Jersey color/ });
    await userEvent.click(trigger);
    const panel = await canvas.findByRole('dialog', { name: 'Jersey color' });
    await userEvent.click(
      within(panel).getByRole('button', { name: 'Planetarium blue' }),
    );
    await expect(
      within(panel).getByRole('textbox', { name: 'Hex color' }),
    ).toHaveValue(planetariumBlue);
    await expect(trigger).toHaveTextContent(infield);
    await userEvent.click(
      within(panel).getByRole('button', { name: 'Cancel' }),
    );
    await expect(trigger).toHaveFocus();
    await expect(panel).not.toBeInTheDocument();

    await userEvent.keyboard('{Enter}');
    const reopened = within(
      await canvas.findByRole('dialog', { name: 'Jersey color' }),
    );
    const hex = reopened.getByRole('textbox', { name: 'Hex color' });
    await expect(hex).toHaveValue(infield);
    await userEvent.clear(hex);
    await userEvent.type(hex, 'blue');
    const apply = reopened.getByRole('button', { name: 'Apply' });
    await expect(apply).toBeDisabled();
    await expect(hex).toHaveAttribute('aria-invalid', 'true');
    await userEvent.clear(hex);
    await userEvent.type(hex, planetariumBlue.toLowerCase());
    await userEvent.click(apply);
    await expect(trigger).toHaveTextContent(planetariumBlue);
    await expect(trigger).toHaveFocus();
  },
};

export const Readonly: Story = { args: { readonly: true } };
export const Disabled: Story = { args: { disabled: true } };
