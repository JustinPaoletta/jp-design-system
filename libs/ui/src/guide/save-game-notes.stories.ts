import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import type { Meta, StoryObj } from '@storybook/angular';
import { expect, userEvent, within } from 'storybook/test';
import {
  JpButton,
  JpCheckbox,
  JpErrorSummary,
  JpHeading,
  JpInlineAlert,
  JpInput,
  JpStack,
  JpText,
} from '../index';

@Component({
  selector: 'jp-guide-save-game-notes',
  imports: [
    ReactiveFormsModule,
    JpButton,
    JpCheckbox,
    JpErrorSummary,
    JpHeading,
    JpInlineAlert,
    JpInput,
    JpStack,
    JpText,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './save-game-notes.html',
  styles: ':host { display: block; max-inline-size: 36rem; }',
})
class SaveGameNotes {
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly summary = viewChild(JpErrorSummary);
  private attempts = 0;
  protected readonly form = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
    share: new FormControl(false, { nonNullable: true }),
  });
  protected readonly submitted = signal(false);
  protected readonly state = signal<'idle' | 'pending' | 'failed' | 'saved'>(
    'idle',
  );
  protected titleError(): string {
    const title = this.form.controls.title;
    return !title.value.trim() && (this.submitted() || title.touched)
      ? 'Enter a note title.'
      : '';
  }

  protected async save(): Promise<void> {
    if (this.state() === 'pending') return;
    this.submitted.set(true);
    if (!this.form.controls.title.value.trim()) {
      afterNextRender(() => this.summary()?.focus(), {
        injector: this.injector,
      });
      return;
    }

    this.state.set('pending');
    this.attempts++;
    await new Promise<void>((resolve) => setTimeout(resolve, 450));
    if (this.destroyRef.destroyed) return;
    this.state.set(this.attempts === 1 ? 'failed' : 'saved');
  }
}

const meta = {
  title: 'Compositions/Save Game Notes',
  component: SaveGameNotes,
} satisfies Meta<SaveGameNotes>;

export default meta;
type Story = StoryObj<SaveGameNotes>;

export const Default: Story = {};

export const SaveAndRetry: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const save = canvas.getByRole('button', { name: 'Save notes' });
    await userEvent.click(save);
    const title = canvas.getByRole('textbox', { name: 'Note title' });
    await userEvent.click(
      await canvas.findByRole('link', { name: 'Enter a note title.' }),
    );
    await expect(title).toHaveFocus();
    await userEvent.type(title, 'Game 6 lineup');
    await userEvent.click(save);
    await expect(
      canvas.getByRole('button', { name: 'Saving notes' }),
    ).toBeDisabled();
    await expect(
      await canvas.findByText('Notes could not be saved.'),
    ).toBeVisible();
    await expect(title).toHaveValue('Game 6 lineup');
    await userEvent.click(canvas.getByRole('button', { name: 'Retry save' }));
    await expect(await canvas.findByText('Notes saved.')).toBeVisible();
  },
};
