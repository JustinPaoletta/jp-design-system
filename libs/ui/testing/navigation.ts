import { TestKey } from '@angular/cdk/testing';
import {
  ariaTrue,
  clickEnabled,
  JpComponentHarness,
  matchingElement,
  text,
  texts,
  TextFieldHarness,
} from './interaction';

export class JpDatePickerHarness extends TextFieldHarness {
  static readonly hostSelector = 'jp-date-picker';
  private readonly days = this.locatorForAll(
    '[role="dialog"] button[data-date]',
  );

  async isOpen(): Promise<boolean> {
    return ariaTrue(await this.control(), 'aria-expanded');
  }

  async open(): Promise<void> {
    if (!(await this.isOpen())) await this.pressKey(TestKey.DOWN_ARROW);
  }

  async selectVisibleDate(date: string): Promise<void> {
    await this.open();
    const day = await matchingElement(
      await this.days(),
      (element) => element.getAttribute('data-date'),
      date,
      'visible calendar date',
    );
    await clickEnabled(day);
  }
}

export class JpDateRangePickerHarness extends JpComponentHarness {
  static readonly hostSelector = 'jp-date-range-picker';
  private readonly dates = this.locatorForAll(JpDatePickerHarness);

  async getStart(): Promise<JpDatePickerHarness> {
    const [start] = await this.dates();
    return start;
  }

  async getEnd(): Promise<JpDatePickerHarness> {
    const [, end] = await this.dates();
    return end;
  }
}

export class JpDialogHarness extends JpComponentHarness {
  static readonly hostSelector = 'jp-dialog';
  private readonly dialog = ':scope > dialog[role="dialog"]';
  private readonly header =
    this.dialog + ' > .jp-dialog__fields > .jp-dialog__header';

  async isOpen(): Promise<boolean> {
    return !!(await this.locatorForOptional(this.dialog)());
  }

  async getTitle(): Promise<string | null> {
    const heading = await this.locatorForOptional(this.header + ' > h2')();
    return heading ? text(heading) : null;
  }

  async dismiss(): Promise<void> {
    const close = await this.locatorFor(this.header + ' > button')();
    await clickEnabled(close);
  }
}

export class JpDropdownMenuHarness extends JpComponentHarness {
  static readonly hostSelector = 'jp-dropdown-menu';
  private readonly triggerSelector =
    ':scope > .jp-dropdown-menu__anchor > [aria-haspopup="menu"]';
  private readonly trigger = this.locatorFor(this.triggerSelector);
  private readonly wrappedButton = this.locatorForOptional(
    this.triggerSelector + ' > button',
  );
  private readonly items = this.locatorForAll(
    '[role="menu"]:not([hidden]) [role^="menuitem"]',
  );

  async isOpen(): Promise<boolean> {
    return ariaTrue(await this.trigger(), 'aria-expanded');
  }

  async open(): Promise<void> {
    const trigger = await this.trigger();
    if (await ariaTrue(trigger, 'aria-expanded')) return;
    await clickEnabled((await this.wrappedButton()) ?? trigger);
  }

  async getItems(): Promise<string[]> {
    return texts(await this.items());
  }

  async selectItem(label: string): Promise<void> {
    await this.open();
    const item = await matchingElement(
      await this.items(),
      text,
      label,
      'menu item',
    );
    await clickEnabled(item);
  }
}

export class JpTabsHarness extends JpComponentHarness {
  static readonly hostSelector = 'jp-tabs';
  private readonly tab = ':scope > [role="tablist"] > [role="tab"]';
  private readonly tabs = this.locatorForAll(this.tab);

  async getTabs(): Promise<string[]> {
    return texts(await this.tabs());
  }

  async getActiveTab(): Promise<string | null> {
    const active = await this.locatorForOptional(
      this.tab + '[aria-selected="true"]',
    )();
    return active ? text(active) : null;
  }

  async selectTab(label: string): Promise<void> {
    const tab = await matchingElement(await this.tabs(), text, label, 'tab');
    await clickEnabled(tab);
  }
}
