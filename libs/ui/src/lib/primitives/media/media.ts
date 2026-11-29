import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { JP_MESSAGES } from '../../i18n';
/** Static image frame. Use native audio/video controls for playable media. */
@Component({
  selector: 'jp-media',
  templateUrl: './media.html',
  styleUrl: './media.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JpMedia {
  private readonly image = viewChild<ElementRef<HTMLImageElement>>('image');
  private readonly messages = inject(JP_MESSAGES);
  readonly src = input.required<string>();
  /** Explicitly supply an empty alt only for a decorative image. */
  readonly alt = input.required<string>();
  readonly caption = input('');
  readonly aspectRatio = input(16 / 9);
  readonly fit = input<'cover' | 'contain'>('cover');
  readonly loading = input<'lazy' | 'eager'>('lazy');
  readonly srcset = input('');
  readonly sizes = input('');
  readonly loadingLabel = input(this.messages.media.loading);
  readonly errorLabel = input(this.messages.media.error);
  readonly loaded = output<void>();
  readonly failed = output<void>();
  private readonly state = signal<{
    src: string;
    phase: 'loaded' | 'failed';
  } | null>(null);
  readonly phase = computed(() =>
    this.state()?.src === this.src() ? this.state()?.phase : 'loading',
  );
  readonly ratio = computed(() =>
    Number.isFinite(this.aspectRatio()) && this.aspectRatio() > 0
      ? this.aspectRatio()
      : 16 / 9,
  );
  constructor() {
    afterNextRender(() => {
      const image = this.image()?.nativeElement;
      const source = this.src();
      // The browser can finish fetching the server image before listeners attach.
      if (!source || !image?.complete || this.phase() !== 'loading') return;
      if (image.naturalWidth > 0) this.onLoad(source);
      else this.onError(source);
    });
  }

  onLoad(source: string): void {
    if (source !== this.src()) return;
    this.state.set({ src: source, phase: 'loaded' });
    this.loaded.emit();
  }
  onError(source: string): void {
    if (source !== this.src()) return;
    this.state.set({ src: source, phase: 'failed' });
    this.failed.emit();
  }
}
