import {
  ariaTrue,
  clickEnabled,
  disabled,
  enterValue,
  JpComponentHarness,
  matchingElement,
  RadioFieldHarness,
  text,
  texts,
  TextFieldHarness,
} from './interaction';

export class JpToolbarHarness extends JpComponentHarness {
  static readonly hostSelector = 'jp-toolbar';
  private readonly frame = this.locatorFor('[role="toolbar"]');
  private readonly actions = this.locatorForAll(
    'button[data-jp-toolbar-action]',
  );
  private readonly visibleActions = this.locatorForAll(
    'button[data-jp-toolbar-action]:not([role])',
  );
  private readonly more = this.locatorForOptional(
    '[role="toolbar"] button[aria-haspopup="menu"]',
  );

  async getLabel(): Promise<string | null> {
    return (await this.frame()).getAttribute('aria-label');
  }

  async getVisibleActions(): Promise<string[]> {
    return texts(await this.visibleActions());
  }

  async hasMoreActions(): Promise<boolean> {
    return !!(await this.more());
  }

  async openMoreActions(): Promise<void> {
    const more = await this.more();
    if (more && !(await ariaTrue(more, 'aria-expanded')))
      await clickEnabled(more);
  }

  private async action(id: string) {
    return matchingElement(
      await this.actions(),
      (element) => element.getAttribute('data-jp-toolbar-action'),
      id,
      'toolbar action',
    );
  }

  async selectAction(id: string): Promise<void> {
    let action = await this.action(id);
    if ((await action.getAttribute('role'))?.startsWith('menuitem')) {
      await this.openMoreActions();
      action = await this.action(id);
    }
    await clickEnabled(action);
  }

  async getActionPressed(id: string): Promise<boolean | null> {
    const action = await this.action(id);
    const state =
      (await action.getAttribute('aria-pressed')) ??
      (await action.getAttribute('aria-checked'));
    return state === null ? null : state === 'true';
  }
}

export class JpFormattedNumberFieldHarness extends TextFieldHarness {
  static readonly hostSelector = 'jp-formatted-number-field';
}

export class JpVerificationCodeInputHarness extends TextFieldHarness {
  static readonly hostSelector = 'jp-verification-code-input';
}

export class JpColorPickerHarness extends JpComponentHarness {
  static readonly hostSelector = 'jp-color-picker';
  private readonly trigger = this.locatorFor('button[aria-haspopup="dialog"]');
  private readonly hex = this.locatorFor('[role="dialog"] input[type="text"]');
  private readonly presets = this.locatorForAll(
    '[role="dialog"] button[aria-pressed]',
  );
  private readonly actions = this.locatorForAll(
    '[role="dialog"] jp-button button',
  );

  async getValue(): Promise<string | null> {
    const value = await this.locatorForOptional(
      'button[aria-haspopup="dialog"] bdi',
    )();
    return value ? text(value) : null;
  }

  async isOpen(): Promise<boolean> {
    return ariaTrue(await this.trigger(), 'aria-expanded');
  }

  async isInvalid(): Promise<boolean> {
    return ariaTrue(await this.trigger(), 'aria-invalid');
  }

  async open(): Promise<void> {
    if (!(await this.isOpen())) await clickEnabled(await this.trigger());
  }

  async setHex(value: string): Promise<void> {
    await this.open();
    await enterValue(await this.hex(), value);
  }

  async selectPreset(label: string): Promise<void> {
    await this.open();
    const preset = await matchingElement(
      await this.presets(),
      text,
      label,
      'color preset',
    );
    await clickEnabled(preset);
  }

  async setChannel(label: string, value: number): Promise<void> {
    await this.open();
    const fieldLabel = await matchingElement(
      await this.locatorForAll('[role="dialog"] label')(),
      text,
      label,
      'color channel',
    );
    const sliderId = await fieldLabel.getAttribute('for');
    if (!sliderId)
      throw new Error('No slider is associated with "' + label + '"');
    const slider = await matchingElement(
      await this.locatorForAll('[role="dialog"] input[type="range"]')(),
      (element) => element.getAttribute('id'),
      sliderId,
      'color slider',
    );
    if (await disabled(slider)) return;
    await slider.setInputValue(String(value));
    await slider.dispatchEvent('input');
  }

  async apply(label = 'Apply'): Promise<void> {
    await this.clickAction(label);
  }

  async cancel(label = 'Cancel'): Promise<void> {
    await this.clickAction(label);
  }

  private async clickAction(label: string): Promise<void> {
    const button = await matchingElement(
      await this.actions(),
      text,
      label,
      'color action',
    );
    await clickEnabled(button);
  }
}

export class JpRatingHarness extends RadioFieldHarness {
  static readonly hostSelector = 'jp-rating';

  async getValue(): Promise<number | null> {
    const value = await this.checkedValue();
    return value === null ? null : Number(value);
  }

  async getMaximum(): Promise<number> {
    return (await this.radios()).length;
  }

  async isReadOnly(): Promise<boolean> {
    return ariaTrue(await this.group(), 'aria-readonly');
  }

  selectRating(value: number): Promise<void> {
    return this.chooseValue(String(value));
  }

  async clear(): Promise<void> {
    await clickEnabled(await this.locatorFor('button')());
  }
}

export class JpRatingDisplayHarness extends JpComponentHarness {
  static readonly hostSelector = 'jp-rating-display';

  async getLabel(): Promise<string | null> {
    return (await this.host()).getAttribute('aria-label');
  }
}

export class JpTeachingCalloutHarness extends JpComponentHarness {
  static readonly hostSelector = 'jp-teaching-callout';
  private readonly anchoredPanel = ':scope > section[role="dialog"]';
  private readonly modalPanel = ':scope > jp-dialog > dialog[role="dialog"]';
  private readonly anchoredHeader =
    this.anchoredPanel + ' > fieldset > .jp-teaching-callout__header';
  private readonly modalHeader =
    this.modalPanel + ' > fieldset > .jp-dialog__header';
  private readonly dialog = this.locatorForOptional(
    this.anchoredPanel,
    this.modalPanel,
  );

  async isOpen(): Promise<boolean> {
    return !!(await this.dialog());
  }

  async isModal(): Promise<boolean> {
    const dialog = await this.dialog();
    return dialog ? ariaTrue(dialog, 'aria-modal') : false;
  }

  async getTitle(): Promise<string | null> {
    const heading = await this.locatorForOptional(
      this.anchoredHeader + ' > h2',
      this.modalHeader + ' > h2',
    )();
    return heading ? text(heading) : null;
  }

  async dismiss(): Promise<void> {
    const button = await this.locatorFor(
      this.anchoredHeader + ' > jp-icon-button > button',
      this.modalHeader + ' > button',
    )();
    await clickEnabled(button);
  }
}

export class JpOnboardingTourHarness extends JpComponentHarness {
  static readonly hostSelector = 'jp-onboarding-tour';
  private readonly callout = this.locatorFor(JpTeachingCalloutHarness);
  private readonly actions = this.locatorForAll(
    '[role="dialog"] jp-button button',
  );

  async isOpen(): Promise<boolean> {
    return (await this.callout()).isOpen();
  }

  async getTitle(): Promise<string | null> {
    return (await this.callout()).getTitle();
  }

  async getProgress(): Promise<string | null> {
    const progress = await this.locatorForOptional(
      '[role="dialog"] [aria-live="polite"]',
    )();
    return progress ? text(progress) : null;
  }

  async previous(label = 'Previous'): Promise<void> {
    await this.clickAction(label);
  }

  async next(label = 'Next'): Promise<void> {
    await this.clickAction(label);
  }

  async finish(label = 'Finish'): Promise<void> {
    await this.clickAction(label);
  }

  async skip(label = 'Skip tour'): Promise<void> {
    await this.clickAction(label);
  }

  async dismiss(): Promise<void> {
    await (await this.callout()).dismiss();
  }

  private async clickAction(label: string): Promise<void> {
    const button = await matchingElement(
      await this.actions(),
      text,
      label,
      'tour action',
    );
    await clickEnabled(button);
  }
}
