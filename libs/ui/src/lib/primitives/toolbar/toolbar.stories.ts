import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { JpToolbar, type JpToolbarAction } from './toolbar';

const meta: Meta<JpToolbar> = {
  title: 'Primitives/Controls/Toolbar',
  component: JpToolbar,
  args: {
    label: 'Lineup actions',
    actions: [
      { id: 'add', label: 'Add player', icon: 'plus' },
      { id: 'publish', label: 'Publish lineup', disabled: true },
      { id: 'pin', label: 'Pin lineup', pressed: false },
      { id: 'copy', label: 'Copy lineup', icon: 'copy' },
    ],
  },
  parameters: { layout: 'padded' },
  render: (args, { parameters }) => {
    const actions = signal<readonly JpToolbarAction[]>(args.actions ?? []);
    const status = signal('');
    return {
      props: {
        ...args,
        actions,
        moreLabel: args.moreLabel ?? 'More actions',
        width: parameters['toolbarWidth'] ?? '32rem',
        direction: parameters['direction'] ?? 'ltr',
        status,
        select: (id: string) => {
          if (id === 'pin') {
            const previous = actions().find((action) => action.id === id);
            const pressed = !previous?.pressed;
            actions.update((items) =>
              items.map((item) =>
                item.id === id ? { ...item, pressed } : item,
              ),
            );
            status.set(pressed ? 'Lineup pinned.' : 'Lineup unpinned.');
          } else {
            status.set(id === 'add' ? 'Player added.' : 'Lineup copied.');
          }
        },
      },
      template: `<div [attr.dir]="direction" [style.inline-size]="width" style="max-inline-size:100%">
        <jp-toolbar [label]="label" [actions]="actions()" [moreLabel]="moreLabel" (actionSelected)="select($event)" />
        @if (status()) { <p role="status">{{ status() }}</p> }
      </div>`,
    };
  },
};

export default meta;
type Story = StoryObj<JpToolbar>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const add = await canvas.findByRole('button', { name: 'Add player' });
    add.focus();
    await userEvent.keyboard('{ArrowRight}');
    const pin = canvas.getByRole('button', { name: 'Pin lineup' });
    await expect(pin).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(pin).toHaveAttribute('aria-pressed', 'true'));
  },
};

export const Overflow: Story = {
  parameters: { toolbarWidth: '14rem' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = await canvas.findByRole('button', { name: 'More actions' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const copy = await canvas.findByRole('menuitem', { name: 'Copy lineup' });
    await userEvent.keyboard('{End}');
    await expect(copy).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  },
};

export const RightToLeft: Story = {
  parameters: { direction: 'rtl' },
  args: {
    actions: [
      { id: 'add', label: 'Add player', icon: 'plus' },
      { id: 'pin', label: 'Pin lineup', pressed: false },
      { id: 'copy', label: 'Copy', icon: 'copy' },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const add = await canvas.findByRole('button', { name: 'Add player' });
    const pin = await canvas.findByRole('button', { name: 'Pin lineup' });
    add.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(pin).toHaveFocus();
  },
};
