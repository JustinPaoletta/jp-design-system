import { TestKey } from '@angular/cdk/testing';
import {
  ariaTrue,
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
    await day.click();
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

  async isOpen(): Promise<boolean> {
    return !!(await this.locatorForOptional('dialog[role="dialog"]')());
  }

  async getTitle(): Promise<string | null> {
    const heading = await this.locatorForOptional('dialog[role="dialog"] h2')();
    return heading ? text(heading) : null;
  }

  async dismiss(): Promise<void> {
    const close = await this.locatorFor(
      'dialog[role="dialog"] button[aria-label]',
    )();
    await close.click();
  }
}

export class JpDropdownMenuHarness extends JpComponentHarness {
  static readonly hostSelector = 'jp-dropdown-menu';
  private readonly trigger = this.locatorFor('[aria-haspopup="menu"]');
  private readonly items = this.locatorForAll(
    '[role="menu"]:not([hidden]) [role^="menuitem"]',
  );

  async isOpen(): Promise<boolean> {
    return ariaTrue(await this.trigger(), 'aria-expanded');
  }

  async open(): Promise<void> {
    if (!(await this.isOpen())) await (await this.trigger()).click();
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
    await item.click();
  }
}

export class JpTabsHarness extends JpComponentHarness {
  static readonly hostSelector = 'jp-tabs';
  private readonly tabs = this.locatorForAll('[role="tab"]');

  async getTabs(): Promise<string[]> {
    return texts(await this.tabs());
  }

  async getActiveTab(): Promise<string | null> {
    const active = await this.locatorForOptional(
      '[role="tab"][aria-selected="true"]',
    )();
    return active ? text(active) : null;
  }

  async selectTab(label: string): Promise<void> {
    const tab = await matchingElement(await this.tabs(), text, label, 'tab');
    await tab.click();
  }
}
