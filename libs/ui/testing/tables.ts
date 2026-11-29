import { ComponentHarness, parallel } from '@angular/cdk/testing';
import { clickEnabled, JpComponentHarness, text, texts } from './interaction';

class TableRowHarness extends ComponentHarness {
  static readonly hostSelector = ':scope > tbody > tr';

  async getCells(): Promise<string[]> {
    return texts(await this.locatorForAll(':scope > td, :scope > th')());
  }
}

class TableHeaderHarness extends ComponentHarness {
  static readonly hostSelector = ':scope > thead > tr > th';

  async getHeading(): Promise<string> {
    return (await this.host()).text({
      exclude: '[aria-hidden="true"], button .jp-table__sr-only',
    });
  }

  async sort(): Promise<void> {
    const button = await this.locatorFor('button')();
    await clickEnabled(button);
  }
}

class DataTableHarness extends ComponentHarness {
  static readonly hostSelector = 'table';
  readonly headings = this.locatorForAll(TableHeaderHarness);

  async getCaption(): Promise<string | null> {
    const caption = await this.locatorForOptional(':scope > caption')();
    return caption ? text(caption) : null;
  }

  async getColumnHeadings(): Promise<string[]> {
    const headings = await this.headings();
    return parallel(() => headings.map((heading) => heading.getHeading()));
  }

  async getRows(): Promise<string[][]> {
    const rows = await this.locatorForAll(TableRowHarness)();
    return parallel(() => rows.map((row) => row.getCells()));
  }
}

export class JpTableHarness extends JpComponentHarness {
  static readonly hostSelector = 'jp-table';
  private readonly table = this.locatorFor(DataTableHarness);

  async getColumnHeadings(): Promise<string[]> {
    return (await this.table()).getColumnHeadings();
  }

  async getRows(): Promise<string[][]> {
    return (await this.table()).getRows();
  }

  async sortBy(heading: string): Promise<void> {
    const headers = await (await this.table()).headings();
    const names = await parallel(() =>
      headers.map((header) => header.getHeading()),
    );
    const header = headers[names.indexOf(heading)];
    if (!header) throw new Error('No table column matches "' + heading + '"');
    await header.sort();
  }
}

export class JpChartHarness extends JpComponentHarness {
  static readonly hostSelector =
    'jp-chart, jp-doughnut-chart, jp-scatter-chart';
  private readonly table = this.locatorForOptional(DataTableHarness);
  private readonly details = this.locatorForOptional('details');

  async hasData(): Promise<boolean> {
    return !!(await this.table());
  }

  async isDataOpen(): Promise<boolean> {
    const details = await this.details();
    return details ? details.getProperty<boolean>('open') : false;
  }

  async openData(): Promise<void> {
    if (!(await this.isDataOpen()))
      await (await this.locatorFor('details > summary')()).click();
  }

  async getCaption(): Promise<string | null> {
    return (await this.table())?.getCaption() ?? null;
  }

  async getColumnHeadings(): Promise<string[]> {
    return (await this.table())?.getColumnHeadings() ?? [];
  }

  async getRows(): Promise<string[][]> {
    return (await this.table())?.getRows() ?? [];
  }
}
