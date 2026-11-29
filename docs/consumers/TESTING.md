# Test JP components

Use the preview harnesses from `@jp-design-system/ui/testing` in Angular component tests.
See the [testing inventory](../governance/MATURITY.md#testing-entry-point).

## Install the testing dependency

Install Angular CDK as a development dependency in the project that runs the tests.
Keep the CDK and Angular packages on the same major version.

```sh
npm install --save-dev @angular/cdk@22.2.1
```

## Use a harness

Create an Angular TestBed fixture that renders the component.
Get the harness from the fixture loader.
Use `await` for each harness action and query.

```ts
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { JpButtonHarness } from '@jp-design-system/ui/testing';

const loader = TestbedHarnessEnvironment.loader(fixture);
const button = await loader.getHarness(JpButtonHarness);
await button.click();
```

After an action, check the application result in the host fixture.
For example, check the form value or the selected item.

## Inspect chart data

`JpChartHarness` reads the accessible data table for all three chart components.
Use `hasData()` to check for a table.
Use `openData()` before you read the caption, column headings, or rows.
Use browser inspection for the plotted result.

## Check the installed package

Run the package smoke check from a repository checkout.

```sh
npm exec -- nx run packages:smoke
```

The check installs the built archives in a separate consumer.
It verifies the primary entry point with the optional CDK dependency absent.
It then installs CDK and runs the testing entry point in an Angular TestBed fixture.
