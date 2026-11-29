import { TestKey } from '@angular/cdk/testing';
import {
  ariaTrue,
  clickEnabled,
  disabled,
  JpComponentHarness,
  matchingElement,
  RadioFieldHarness,
  text,
  texts,
  TextFieldHarness,
} from './interaction';

export class JpButtonHarness extends JpComponentHarness {
  static readonly hostSelector: string = 'jp-button';
  protected readonly button = this.locatorFor('button');

  async click(): Promise<void> {
    await clickEnabled(await this.button());
  }

  async getText(): Promise<string> {
    return text(await this.button());
  }

  async isDisabled(): Promise<boolean> {
    return disabled(await this.button());
  }
}

export class JpIconButtonHarness extends JpButtonHarness {
  static override readonly hostSelector: string = 'jp-icon-button';

  async getLabel(): Promise<string | null> {
    return (await this.button()).getAttribute('aria-label');
  }
}

export class JpInputHarness extends TextFieldHarness {
  static readonly hostSelector = 'jp-input';
}

export class JpTextareaHarness extends TextFieldHarness {
  static readonly hostSelector = 'jp-textarea';
}

export class JpSelectHarness extends JpComponentHarness {
  static readonly hostSelector = 'jp-select';
  private readonly trigger = this.locatorFor('button[role="combobox"]');
  private readonly options = this.locatorForAll(
    '[role="listbox"] [role="option"]',
  );

  async getValue(): Promise<string> {
    return (await this.locatorFor('select')()).getProperty<string>('value');
  }

  async getText(): Promise<string> {
    return text(await this.trigger());
  }

  async isDisabled(): Promise<boolean> {
    return disabled(await this.trigger());
  }

  async isOpen(): Promise<boolean> {
    return ariaTrue(await this.trigger(), 'aria-expanded');
  }

  async open(): Promise<void> {
    if (!(await this.isOpen())) await clickEnabled(await this.trigger());
  }

  async getOptions(): Promise<string[]> {
    return texts(await this.options());
  }

  async selectOption(label: string): Promise<void> {
    await this.open();
    const option = await matchingElement(
      await this.options(),
      text,
      label,
      'select option',
    );
    await clickEnabled(option);
  }
}

export class JpCheckboxHarness extends JpComponentHarness {
  static readonly hostSelector = 'jp-checkbox';
  private readonly control = this.locatorFor('input[type="checkbox"]');

  async isChecked(): Promise<boolean> {
    return (await this.control()).getProperty<boolean>('checked');
  }

  async isDisabled(): Promise<boolean> {
    return disabled(await this.control());
  }

  async toggle(): Promise<void> {
    await clickEnabled(await this.control());
  }

  async setChecked(checked: boolean): Promise<void> {
    if ((await this.isChecked()) !== checked) await this.toggle();
  }
}

export class JpSwitchHarness extends JpComponentHarness {
  static readonly hostSelector = 'jp-switch';
  private readonly button = this.locatorFor('button[role="switch"]');

  async isChecked(): Promise<boolean> {
    return ariaTrue(await this.button(), 'aria-checked');
  }

  async isDisabled(): Promise<boolean> {
    return disabled(await this.button());
  }

  async toggle(): Promise<void> {
    await clickEnabled(await this.button());
  }

  async setChecked(checked: boolean): Promise<void> {
    if ((await this.isChecked()) !== checked) await this.toggle();
  }
}

export class JpRadioGroupHarness extends RadioFieldHarness {
  static readonly hostSelector = 'jp-radio-group';

  getValue(): Promise<string | null> {
    return this.checkedValue();
  }

  selectOption(value: string): Promise<void> {
    return this.chooseValue(value);
  }
}

export class JpComboboxHarness extends TextFieldHarness {
  static readonly hostSelector = 'jp-combobox';
  private readonly options = this.locatorForAll(
    '[role="listbox"] [role="option"]',
  );

  async isOpen(): Promise<boolean> {
    return ariaTrue(await this.control(), 'aria-expanded');
  }

  async open(): Promise<void> {
    if (!(await this.isOpen())) await this.pressKey(TestKey.DOWN_ARROW);
  }

  async getOptions(): Promise<string[]> {
    return texts(await this.options());
  }

  async selectOption(label: string): Promise<void> {
    await this.open();
    const option = await matchingElement(
      await this.options(),
      text,
      label,
      'combobox option',
    );
    await clickEnabled(option);
  }
}
