import {
  ComponentHarness,
  HarnessPredicate,
  parallel,
  type BaseHarnessFilters,
  type ComponentHarnessConstructor,
  type TestElement,
  type TestKey,
} from '@angular/cdk/testing';

export abstract class JpComponentHarness extends ComponentHarness {
  static with<T extends JpComponentHarness>(
    this: ComponentHarnessConstructor<T>,
    filters: BaseHarnessFilters = {},
  ): HarnessPredicate<T> {
    return new HarnessPredicate(this, filters);
  }
}

export function text(element: TestElement): Promise<string> {
  return element.text({ exclude: '[aria-hidden="true"]' });
}

export function texts(elements: TestElement[]): Promise<string[]> {
  return parallel(() => elements.map(text));
}

export async function matchingElement(
  elements: TestElement[],
  read: (element: TestElement) => Promise<string | null>,
  value: string,
  description: string,
): Promise<TestElement> {
  const values = await parallel(() => elements.map(read));
  const element = elements[values.indexOf(value)];
  if (!element)
    throw new Error('No ' + description + ' matches "' + value + '"');
  return element;
}

export function disabled(element: TestElement): Promise<boolean> {
  return element.matchesSelector(':disabled');
}

export async function clickEnabled(element: TestElement): Promise<void> {
  if (!(await disabled(element))) await element.click();
}

export async function ariaTrue(
  element: TestElement,
  attribute: string,
): Promise<boolean> {
  return (await element.getAttribute(attribute)) === 'true';
}

export async function enterValue(
  control: TestElement,
  value: string,
): Promise<void> {
  if (
    (await disabled(control)) ||
    (await control.getProperty<boolean>('readOnly'))
  )
    return;
  await control.focus();
  await control.setInputValue(value);
  await control.dispatchEvent('input');
}

export abstract class TextFieldHarness extends JpComponentHarness {
  protected readonly control = this.locatorFor(
    'input:not([type="hidden"]), textarea',
  );

  async getValue(): Promise<string> {
    return (await this.control()).getProperty<string>('value');
  }

  async setValue(value: string): Promise<void> {
    await enterValue(await this.control(), value);
  }

  async focus(): Promise<void> {
    await (await this.control()).focus();
  }

  async blur(): Promise<void> {
    await (await this.control()).blur();
  }

  async pressKey(key: TestKey): Promise<void> {
    const control = await this.control();
    if (await disabled(control)) return;
    await control.focus();
    await control.sendKeys(key);
  }

  async isDisabled(): Promise<boolean> {
    return disabled(await this.control());
  }

  async isReadOnly(): Promise<boolean> {
    return (await this.control()).getProperty<boolean>('readOnly');
  }

  async isInvalid(): Promise<boolean> {
    return ariaTrue(await this.control(), 'aria-invalid');
  }

  async getError(): Promise<string | null> {
    const error = await this.locatorForOptional('[role="alert"]')();
    return error ? text(error) : null;
  }
}

export abstract class RadioFieldHarness extends JpComponentHarness {
  protected readonly group = this.locatorFor('fieldset');
  protected readonly radios = this.locatorForAll('input[type="radio"]');

  protected async checkedValue(): Promise<string | null> {
    const checked = await this.locatorForOptional(
      'input[type="radio"]:checked',
    )();
    return checked ? checked.getProperty<string>('value') : null;
  }

  protected async chooseValue(value: string): Promise<void> {
    const radio = await matchingElement(
      await this.radios(),
      (element) => element.getProperty<string>('value'),
      value,
      'radio option',
    );
    await clickEnabled(radio);
  }

  async isDisabled(): Promise<boolean> {
    return disabled(await this.group());
  }
}
