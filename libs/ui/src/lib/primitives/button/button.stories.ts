import type { Meta, StoryObj } from '@storybook/angular';
import { expect } from 'storybook/test';
import {
  JP_BUTTON_TYPES,
  JP_BUTTON_VARIANTS,
  JP_CONTROL_SIZES,
  type JpButtonType,
  type JpButtonVariant,
  type JpControlSize,
} from '../shared/primitive-types';
import { JpButton } from './button';

type ButtonStoryArgs = {
  variant: JpButtonVariant;
  size: JpControlSize;
  type: JpButtonType;
  disabled: boolean;
  loading: boolean;
  loadingLabel: string;
  label: string;
};

const meta: Meta<ButtonStoryArgs> = {
  title: 'Primitives/Controls/Button',
  component: JpButton,
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    variant: {
      control: 'select',
      options: JP_BUTTON_VARIANTS,
    },
    size: {
      control: 'select',
      options: JP_CONTROL_SIZES,
    },
    type: {
      control: 'select',
      options: JP_BUTTON_TYPES,
    },
    disabled: {
      control: 'boolean',
    },
    label: {
      control: 'text',
    },
  },
  args: {
    variant: 'primary',
    size: 'md',
    type: 'button',
    disabled: false,
    loading: false,
    loadingLabel: 'Loading schedule',
    label: 'Save visit notes',
  },
  render: (args) => ({
    props: args,
    template: `
      <jp-button
        [variant]="variant"
        [size]="size"
        [type]="type"
        [disabled]="disabled"
        [loading]="loading"
        [loadingLabel]="loadingLabel"
      >
        {{ label }}
      </jp-button>
    `,
  }),
};

export default meta;
type Story = StoryObj<ButtonStoryArgs>;

export const Primary: Story = {
  args: { variant: 'primary', label: 'Save visit notes' },
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('jp-button');
    await expect(host?.classList.contains('jp-button--primary')).toBe(true);
    const button = canvasElement.querySelector('button');
    await expect(button).toBeTruthy();
    await expect(button?.disabled).toBe(false);
  },
};

export const Secondary: Story = {
  args: { variant: 'secondary', label: 'View program schedule' },
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('jp-button');
    await expect(host?.classList.contains('jp-button--secondary')).toBe(true);
  },
};

export const Ghost: Story = {
  args: { variant: 'ghost', label: 'View Discovery Day recap' },
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('jp-button');
    await expect(host?.classList.contains('jp-button--ghost')).toBe(true);
  },
};

export const Destructive: Story = {
  args: { variant: 'destructive', label: 'Remove from collection' },
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('jp-button');
    await expect(host?.classList.contains('jp-button--destructive')).toBe(true);
  },
};

export const Disabled: Story = {
  args: { disabled: true, label: 'Visit record locked' },
  play: async ({ canvasElement }) => {
    const button = canvasElement.querySelector('button');
    await expect(button?.disabled).toBe(true);
  },
};

export const Sizes: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="display:flex; align-items:center; gap:1rem;">
        <jp-button [variant]="variant" size="sm">View educator</jp-button>
        <jp-button [variant]="variant" size="md">View educator</jp-button>
        <jp-button [variant]="variant" size="lg">View educator</jp-button>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const buttons = canvasElement.querySelectorAll('jp-button');
    await expect(buttons.length).toBe(3);
    await expect(buttons[0].classList.contains('jp-button--sm')).toBe(true);
    await expect(buttons[2].classList.contains('jp-button--lg')).toBe(true);
  },
};

export const Loading: Story = {
  args: {
    loading: true,
    loadingLabel: 'Saving visit notes',
    label: 'Save visit notes',
  },
  play: async ({ canvasElement }) => {
    const button = canvasElement.querySelector('button');
    await expect(button?.disabled).toBe(true);
    await expect(button?.getAttribute('aria-busy')).toBe('true');
    await expect(button).toHaveAccessibleName('Saving visit notes');
    await expect(button?.textContent).toContain('Save visit notes');
  },
};
