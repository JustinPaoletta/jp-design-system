# Charts and virtual tables

These APIs are preview. `/data-performance` combines Rays sample statistics and
10,000 roster rows in a consumer screen. Consumers own fetching, sorting, selection,
errors, persistence, and business decisions.

## Chart integration

The chart components load Chart.js 4.5.1 (MIT) in the browser when they render a plot.
They register the controllers and elements for the selected chart type.
The server renders the native table with the chart description and data.
Chart.js starts after hydration.
See the [bundle integration guidance](https://www.chartjs.org/docs/latest/getting-started/integration.html)
and [canvas accessibility guidance](https://www.chartjs.org/docs/latest/general/accessibility.html).

### Common inputs and states

- Supply a nonempty, document-unique `id` and a `label`. You can also supply a `description`.
- Set `locale` and `formatOptions` to format chart numbers. The default is en-US with up to two decimal places.
  Invalid format settings use the default.
- Set `loading` while data loads. During refresh, valid data stays available.
  Set `error` when the application cannot supply data. Handle the `retry` output to reload it.
- Open "View chart data" to read the native table with a keyboard or with JavaScript disabled.
  Forced colors opens the table and hides the plot.
- If the chart engine fails, the table stays available.
  In the doughnut and scatter charts, select "Retry" to retry the plot.
- Set `--jp-chart-plot-height` to change the plot height. The default is `20rem`.
  The doughnut uses this value as its maximum diameter.
- Use `provideJpMessages({ chart: … })` to translate built-in text.

The charts disable animation. The browser reads the chart colors from semantic tokens.
Theme changes update the canvas with the current colors.
The chart components release the engine instance when the chart changes or Angular removes it.

### Bar and line charts

`JpChart` compares up to four series across 500 categories.
Set `type` to `bar` or `line`. The default is `bar`.
Set `stacked` to `true` to stack the values in each bar category.
The chart stacks positive and negative values on their respective sides of zero.

```html
<jp-chart id="runs-by-inning" label="Runs by inning" [labels]="innings" [series]="clubs" type="bar" stacked />
```

- Supply category strings in `labels`. Each `JpChartSeries` needs a distinct `id`, a `label`, and `values`.
  Give each category one finite number or `null`. The table shows `null` as "No value".
  If the data fails validation, correct the data and supply it again.
- Use `hiddenSeries` and `hiddenSeriesChange` to control series visibility.
  The native table includes values for hidden series.
  When every series is hidden, the chart gives instructions to show a series.
- Use `activeIndex` and `activeIndexChange` to control the "Inspect category" field.
  The field and its readout expose the selected category values.
- Set `controlsCollapsed` to `true` to move the legend and category control inside "View chart data".
  The default is `false`.
  During refresh, the legend and category control stay in position and become disabled.
- With decimal formatting and `maximumFractionDigits: 0`, the value axis uses whole-number ticks.

### Doughnut charts

`JpDoughnutChart` shows the parts of a total.
Supply up to eight `JpDoughnutChartSegment` items in `segments`.
Each item contains a distinct `id`, a `label`, and a finite, nonnegative `value`.

```html
<jp-doughnut-chart id="pitch-mix" label="Bullpen pitch mix" segmentLabel="Pitch type" valueLabel="Pitches (count)" [segments]="pitchCounts" />
```

Set `segmentLabel` and `valueLabel` to name the table columns.
The default column names are "Segment" and "Value".

The plot uses each value's share of the total. The table and tooltip show the input values.
Zero values stay in the table. If all values are zero, the component shows "All values are zero" with the table.
If the input is empty, the component shows "No chart data".

### Scatter charts

`JpScatterChart` plots pairs of numbers on two linear axes.
Supply up to four `JpScatterChartSeries` items with up to 500 points across all series.
Each series contains a distinct `id`, a `label`, and `points`.
Each `JpScatterChartPoint` has finite `x` and `y` coordinates.
Points can share coordinates. The table includes each point in input order.

```html
<jp-scatter-chart id="practice-hits" label="Batting practice" xAxisLabel="Exit velocity (mph)" yAxisLabel="Launch angle (degrees)" [series]="battedBalls" />
```

Supply `xAxisLabel` and `yAxisLabel` to name the axes and the table columns.
Include the units in these labels when applicable.
Each series uses a different point shape.
If all series are empty, the component shows "No chart data".
If the data exceeds the limits or contains invalid values, correct the data and supply it again.

## Fixed-height virtual table

`JpVirtualTable` is an optional separate component. Existing `JpTable` behavior is
unchanged. Use normal table pagination for small or variable-height datasets.
Virtualization is for large flat datasets with continuous navigation.

```html
<jp-virtual-table label="Service inventory" [columns]="columns" [rows]="services" rowKey="id" [height]="360" [rowHeight]="48" [overscan]="6" selectable [selectedKeys]="selected" (selectionChange)="selected = $event" [sort]="sort" (sortChange)="sort = $event" />
```

- `rows` use the existing flat table cell vocabulary. `rowKey` is a unique finite
  number/string property or accessor; missing/duplicate keys and duplicate column
  keys show a diagnostic. `columns` use `JpSortableTableColumn`.
- `height` defaults to 360 px, clamped to 120–1200. `rowHeight` defaults to 48 px,
  clamped to 40–160 and rounded to the nearest whole CSS pixel. The component and
  exported range helper use the same rounded value to avoid accumulated subpixel
  drift across large datasets. Truncated text uses an ellipsis and a JP tooltip. Row
  geometry stays fixed across density modes; changing rowHeight recalculates it.
- `overscan` defaults to six rows each side, clamped to 0–50. `rangeChange` emits
  `JpVirtualRange`: zero-based start and exclusive end, plus total. The exported
  `jpVirtualRange` helper calculates the same bounded window. Partial boundary
  rows are included even with zero overscan; at the beginning of the dataset,
  the mounted window compensates for unavailable preceding overscan rows.
- The scroll region is labeled and keyboard focusable. Its native table has a
  sticky 40 px header, full `aria-rowcount`/`aria-colcount`, and original row/column
  indices; inert spacer rows are excluded from accessibility semantics.
- During refresh, existing rows retain their scroll container, scroll position and focus.
  Without usable rows, loading shows a placeholder.
- Selection is consumer-controlled and survives window changes. Sorting emits
  the existing three-state sort request; the consumer supplies the reordered rows.
- If scrolling would recycle the focused checkbox row, focus moves to the labeled
  scroll region before that row is removed. Input-driven sorting, filtering,
  removal and selection-control changes use the same recovery before DOM updates.
  Dataset shrink clamps the scroll offset.
- `virtual`/`virtualChange` give an explicit native paginated alternative. In
  paginated mode `page`/`pageChange` and `pageSize` (default 50, maximum 500) expose
  every row through existing table and pagination components. This alternative
  avoids relying on assistive technology navigating a partially mounted table.
  Selecting the already-active mode keeps its scroll position and page.
  A page or page-size change returns the paginated scroll region to its start.
- The application controls `loading`, `error` and `retry`. Copy uses
  `provideJpMessages({ virtualTable: … })`, plus existing table/pagination messages.
- Styling uses table, text, border, focus, spacing, typography and control tokens.
  No scroll, row entrance or reorder animation is introduced.

Not supported in the virtual mode: variable-height cells, projected interactive
cell templates, row-detail panels, tree rows, pinned columns, or column resizing.
Compose those with the normal table or propose a measured extension first.

## Measurement and verification

The browser regression uses the real 10,000-service application screen. It makes sure that fewer than 30 data rows are mounted and the row height is exactly 48 px. It exercises access to the last row, selection across distant windows and sorting. It also examines paginated access to all rows.

It also attaches a reproducible full native-table construction/layout measurement for 10,000 rows and three columns. That baseline is native DOM, **not an Angular rendering benchmark**; elapsed times are diagnostic and have no flaky speed gate. Actual per-browser results are recorded in [QA evidence](qa/VERIFICATION.md).

The native table semantics follow the
[W3C table guidance](https://www.w3.org/WAI/ARIA/apg/patterns/table/).
Unit, Storybook, browser, axe, visual and packaged-consumer checks cover the
implemented contract. Manual assistive-technology/forced-colors inspection and
consumer API feedback remain promotion requirements.
