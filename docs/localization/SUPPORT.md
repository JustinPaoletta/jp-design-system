# Runtime and browser support

Compared with repository configuration on October 11, 2026. Built-in copy
and translation providers are documented in [Message contract](CONTRACT.md).

## Versions and platforms

| Area               | Contract and tested version                                                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Angular            | UI peers on `^22.2.1`; workspace and isolated consumer smoke use 22.2.1. The peer range permits later 22.x versions, which are not all independently tested.        |
| RxJS               | UI peers on `^7.8.0`; workspace dependency is `~7.8.0`.                                                                                                             |
| Node/npm           | Development uses Node 24.21.0 from `.nvmrc` and npm 11. Root engines accept Node `^24.15.0` and npm `>=11 <12`.                                                     |
| Browsers           | Chromium/Firefox/WebKit functional and axe checks on macOS locally and Linux CI; macOS Chromium visual baselines. Firefox is part of the functional and axe matrix. |
| Direction/language | Set `dir` and `lang` on an ancestor. Logical CSS follows direction; individual keyboard/placement behavior is defined by each API.                                  |

The [QA support matrix](../qa/SUPPORT_MATRIX.md) records accessibility,
forced-colors, zoom and assistive-technology boundaries.

## Native dialog and popover

`JpDialog`/`JpDrawer` use native `<dialog>.showModal()` after browser render.
If the method is missing or throws, the component sets the `open` attribute. Native `cancel` is
prevented so the overlay stack decides which registered layer closes.

Menus, popovers, tooltips, combobox and date/time picker panels use
[the overlay manager](../../libs/ui/src/lib/primitives/shared/overlay-manager.ts).
It sets `popover="manual"` and calls `showPopover()` for the native top layer.
If unsupported or rejected, it removes the popover attribute and uses a
fixed-position panel measured from the anchor. Pixel coordinates are geometry,
not theme tokens. The fallback does not promise identical clipping or page
inertness. See individual APIs before relying on those differences.

Date and time picker fields and panels use JP styles.
They keep civil-string values and the documented keyboard behavior.
The operating system supplies the file chooser after the JP upload button opens it.
Physical touch and screen-reader inspections remain open.
Repeated `details.name` grouping is tested in the declared Chromium/Firefox/WebKit matrix.

## SSR and hydration

The UI package supports server rendering and hydration with Angular 22.
The package fixture uses Angular 22.2.1 and installs the UI and token archives.

Add `provideClientHydration()` to the providers for the server and browser.
Give them the same initial inputs, locale, direction and translated messages.
Use a different Angular `APP_ID` for each Angular application on the same page.

Components reuse their IDs from the server during hydration.
Generated IDs for new browser instances use a separate range.
Supply explicit IDs for links or scripts that refer to a specific control.

Native dialogs, viewport measurements and the chart canvas start in the browser.
The server renders their initial markup and chart data.
See [Distribution](../DISTRIBUTION.md#server-rendering-and-hydration) for fixture checks.

## Directional layout

Shell, assistant, toast, forms and table layouts use logical edges where
appropriate. Off-canvas `translateX` motion is mirrored under `:dir(rtl)`.
Tab horizontal arrows follow writing direction; radio-group ArrowRight moves
to the next enabled option in DOM order. Overlay measurement writes physical
viewport `left`/`top`; tooltip `left`/`right` placements are physical.
Vertical sort arrows are not mirrored. See [icon direction](../content/ICONS.md).

## Locale and formatting

`JP_MESSAGES` gives built-in copy, not automatic locale detection or ICU.
Applications supply message overrides, `lang`/`dir`, and locale/time-zone
inputs. Providers merge with the parent token when their injector is created;
they do not watch later locale changes.

`JpDatePicker` exchanges `YYYY-MM-DD` strings and uses its locale for calendar labels.
`JpTimePicker` exchanges 24-hour civil strings.
Neither field converts time zones.

The application supplies the timeline's formatted `timeLabel` and optional machine-readable `dateTime`.
`JpTimeline` has no locale or time-zone input.
Scheduling uses `Intl.DateTimeFormat` with its locale/time-zone inputs and a Gregorian date model.
Charts use `Intl.NumberFormat` and their formatting options.

Caller-owned table cells,
messages, titles and labels remain application content. Message count
functions use ordinary string interpolation by default; override them for
plural rules or localized number formatting.

## Packages and bundle measurement

The UI package sets `sideEffects: false`; consumer bundlers can remove unused
exports. Chart.js 4.5.1 is a package dependency loaded by the chart in the
browser. No isolated one-component tree-shaking benchmark has been recorded.
The full UI entry size is not the cost of importing one component.
Showcase production budgets and current build evidence are in
[Quality](../QUALITY.md) and [Verification](../qa/VERIFICATION.md).
