import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import {
  JpBadge,
  JpButton,
  JpHeading,
  JpInline,
  JpStack,
  JpText,
} from '../index';

@Component({
  selector: 'jp-guide-foundations',
  imports: [JpBadge, JpButton, JpHeading, JpInline, JpStack, JpText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './foundations.html',
  styleUrl: './foundations.scss',
})
class FoundationSpecimen {
  readonly specimen = input<'color' | 'type'>('color');
  protected readonly swatches = [
    { label: 'Canvas', token: '--jp-color-surface-canvas' },
    { label: 'Raised surface', token: '--jp-color-surface-raised' },
    { label: 'Border', token: '--jp-color-border-default' },
    { label: 'Primary text', token: '--jp-color-text-primary' },
    { label: 'Accent', token: '--jp-color-accent-solid' },
    { label: 'Focus outline', token: '--jp-color-focus-ring' },
  ];
  protected readonly spaces = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'];
}

const meta = {
  title: 'Compositions/Foundation Specimens',
  component: FoundationSpecimen,
  args: { specimen: 'color' },
} satisfies Meta<FoundationSpecimen>;

export default meta;
type Story = StoryObj<FoundationSpecimen>;

export const ColorTokens: Story = {};

export const DarkTheme: Story = {
  globals: { theme: 'dark', accent: 'gold', density: 'default' },
};

export const LightTheme: Story = {
  globals: { theme: 'light', accent: 'gold', density: 'default' },
};

export const TypographyAndSpacing: Story = {
  args: { specimen: 'type' },
};
