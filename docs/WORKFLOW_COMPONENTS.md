# Everyday workflow components

Import these preview APIs from `@jp-design-system/ui`.
Showcase `/workflows` loads on demand and has a link from `/product-tools`.

## Commands and context actions

`JpCommandPalette` displays application commands in a modal search panel.
It takes a controlled `open` value and emits `openChange`.
It accepts a flat registry of `JpCommand`.
Each command must have a stable unique `id` and a `label`.
Optional fields are `description`, `section`, `keywords`, `shortcut` and `disabled`.

Sections follow their first appearance in the registry.
Search matches labels, descriptions and keywords through the browser's locale-aware lowercase operation.
The application supplies translated text, routing, command execution and any fuzzy-search behavior.
Selection emits the command ID.
The component does not execute command code.

The palette uses `JpDialog` for dismissal, focus containment and focus restoration.
Focus starts in the search input.
Results use a combobox/listbox with an active descendant.
Pointer selection keeps input focus.

| Key        | Result                                                       |
| ---------- | ------------------------------------------------------------ |
| Arrow keys | Focus moves through enabled results and wraps at either end. |
| Home / End | Focus moves to the first or last enabled result.             |
| Enter      | The focused command is selected.                             |

`shortcutEnabled` defaults to false.
When enabled, it registers Control/Command + K and declared modifier chords while the palette is closed.
It ignores editable fields and events already handled.
`shortcut: ['Mod', 'Shift', 'D']` calls the first enabled matching command and displays those keys.
Unmodified letter keys and key sequences are not registered.

| Shortcut token | Accepted meaning or aliases |
| -------------- | --------------------------- |
| Mod            | Control or Meta             |
| Ctrl / Control | Control                     |
| Command / Meta | Meta                        |
| Option / Alt   | Alt                         |
| Shift          | Shift                       |

Set labels and shortcuts for the target platform.
Install one active palette per document.
The library does not coordinate multiple command registries or saved state.

`JpContextMenu` accepts a required `label` and `JpMenuAction[]`.
Each action must have `id` and `label`; `disabled` is optional.
Project the application region into the component.
A persistent More actions button gives touch and visible keyboard access.
Editable descendants keep their native context menus.

| Action or key              | Result                                                    |
| -------------------------- | --------------------------------------------------------- |
| Right-click                | The menu opens at the pointer.                            |
| ContextMenu / Shift + F10  | The menu opens from the focused region.                   |
| Arrow keys / Home / End    | Focus moves between enabled actions.                      |
| Single-character typeahead | Focus moves to a matching action.                         |
| Escape                     | The menu closes and focus returns to the opener.          |
| Tab                        | Focus leaves the menu.                                    |
| Outside click              | The menu closes and focus stays at the click destination. |

The top-layer helper keeps the menu inside the viewport.
Selection emits `actionSelected`.
IDs must be unique.
Nested submenus are not supported.

## Dates and times

`JpDatePicker` and `JpTimePicker` use JP fields and popup panels.
They keep the existing label, hint, error and CVA behavior.
They accept id/name, required, readonly and disabled values.
They supply Angular validators through `NG_VALIDATORS`.

Changes to required/min/max/step request validation again.
The application supplies form error text through `error`.
Native form validation uses a styled inline message when submission fails.

Date values are empty strings or Gregorian `YYYY-MM-DD`, with years from 0001 to 9999.
Min/max use the same format.
Step defaults to one day and starts from min or 1970-01-01.
It accepts a positive number or `'any'`.

Invalid civil dates, reversed bounds, missing required values and step mismatches have explicit errors:
`date`, `dateBounds`, `minDate`, `maxDate`, `required`, `dateStep` and `stepDate`.

`JpDateRangePicker` must have a group label.
Its CVA value is `JpDateRangeValue = readonly [string, string]`.
Start/end labels use message defaults and accept overrides.
Both controls keep independently entered values, including reversed dates.
The component does not swap values or convert time zones.

Validation distinguishes `dateRange`, `dateRangeIncomplete`, `dateOrder` and `required`.
Min/max apply to both endpoints.
An optional range is empty only when both endpoints are empty.
Equal dates are allowed.

Time values are empty strings or `HH:mm[:ss[.sss]]`.
Hours range from 00 to 23; minutes and seconds range from 00 to 59.
Optional fractional seconds contain one to three digits.

Min/max are local wall times.
Overnight intervals produce `timeBounds`; the application must model those intervals separately.
Step uses seconds, defaults to 60 and starts from min or midnight.
It accepts a positive value or `'any'`.
Time errors are `time`, `timeBounds`, `minTime`, `maxTime`, `timeStep`, `stepTime` and `required`.

`JpDatePicker` shows a Gregorian calendar with one month and six weeks.
The text field accepts `YYYY-MM-DD`.
`locale` defaults to Angular's `LOCALE_ID` and formats month and weekday labels.
`weekStartsOn` defaults to `0` (Sunday); values from `0` through `6` select the first weekday.

| Key                       | Calendar result                                   |
| ------------------------- | ------------------------------------------------- |
| ArrowDown in the field    | The calendar opens.                               |
| Arrow keys                | Focus moves by one day or one week.               |
| Home / End                | Focus moves to the first or last weekday.         |
| PageUp / PageDown         | Focus moves to the previous or next month.        |
| Shift + PageUp / PageDown | Focus moves to the previous or next year.         |
| Enter / Space             | An available date is selected.                    |
| Escape                    | The popup closes and focus returns to its opener. |

Unavailable dates remain in the grid for keyboard navigation.
They cannot change the value.
Horizontal arrows follow writing direction.
Date selection commits the value and closes the popup.

Month controls cannot move beyond the configured date bounds.
Months without available dates show a status message.
Arrow navigation stays within the date bounds.
Enter and Space select the active date, including before the next render.
The calendar scrolls to keep the focused date visible.
Scrolling or repositioning a popup preserves its scroll position.

`JpTimePicker` shows a custom panel with time controls and Apply/Clear actions.
The text field accepts the canonical 24-hour format described above.
The panel keeps edits separate until Apply.
Escape cancels panel edits.
The configured bounds and step also apply to panel values.

The panel shows the allowed range, interval, and interval start.
Each time control refers to these instructions.

`JpDateRangePicker` uses two JP date pickers.
The endpoints stack when their container cannot show two full date fields.
`jp-input` with `type="date"` or `type="time"` uses the same themed controls.
All picker panels use the shared overlay manager.
Disabled or read-only fields cannot open a panel.
Form reset closes the panel and restores the supplied value.

The application controls time zones, other input formats and server-side validation.
These fields do not convert civil values to timestamps.
Physical touch and assistive-technology inspections remain separate from automated checks.

```ts
readonly dates = new FormControl<JpDateRangeValue>(['2026-10-10', '2026-10-14']);
readonly time = new FormControl('09:00');
```

```html
<jp-date-range-picker label="Event dates" [formControl]="dates" min="2026-10-01" max="2026-10-31" required /> <jp-time-picker label="Start time" [formControl]="time" min="09:00" max="17:00" [step]="900" />
```

## Colors

`JpColorPicker` uses the `jp-color-picker` selector.
It accepts opaque sRGB colors in `#RRGGBB` format, with six hexadecimal digits after the number sign.
Its Angular form value is `string | null`.
Apply writes a changed color in uppercase, or `null` for an empty optional field.

| Input                  | Behavior                                                                                                    |
| ---------------------- | ----------------------------------------------------------------------------------------------------------- |
| `label`                | Required. Names the visible field and its popup.                                                            |
| `id`                   | Gives the trigger an explicit ID. The component generates an ID when this input is empty.                   |
| `name`                 | Includes a valid applied color in native form data. Empty and disabled values are omitted.                  |
| `hint`, `error`        | Show instructions or an error below the trigger. An error takes precedence.                                 |
| `required`             | An empty form value gives a `required` error. Defaults to false.                                            |
| `disabled`, `readonly` | Prevent edits and close the popup. Defaults to false. A read-only field still gives its value in form data. |
| `presets`              | A list of `JpColorPreset` objects with `label` and `value`. Defaults to an empty list.                      |
| `labels`               | Optional `Partial<JpColorPickerLabels>` overrides for built-in English text.                                |

Preset labels must contain text. Preset values must use six hexadecimal digits.
For duplicate colors, the first valid preset label is used.
The component shows the preset labels and a check mark for the selected preset.

Open the popup to enter a hex value, choose a preset, or adjust hue, saturation, and lightness.
Hue ranges from 0 to 359 degrees. Saturation and lightness range from 0 to 100 percent.
Hex entry accepts upper or lower case and ignores leading and trailing space.
A hex value with the wrong format disables Apply and shows an error at the text field.
An invalid value supplied by the application gives an Angular `colorHex` error.

The hex field, presets and sliders change the draft in the popup.
Apply updates the form value. It does not submit the form.
Cancel, Escape and interaction outside the field discard the draft.
A form reset or a new value supplied by the application also discards the draft.
The reopened popup starts with the applied value.

| Action                              | Result                                             |
| ----------------------------------- | -------------------------------------------------- |
| Enter or Space on the trigger       | The popup opens and focus moves to the hex field.  |
| Tab or Shift+Tab                    | Focus moves between controls or leaves the field.  |
| Arrow keys, Home or End on a slider | The slider changes its draft value.                |
| Apply, Cancel or Escape             | The popup closes and focus returns to the trigger. |

Use the hex field for exact values.
The picker exchanges opaque sRGB colors only.
Physical touch and assistive-technology inspections remain open.

```ts
readonly color = new FormControl<string | null>('#C69A54');
readonly presets: readonly JpColorPreset[] = [
  { label: 'Infield gold', value: '#C69A54' },
  { label: 'Dugout blue', value: '#164BA0' },
];
```

```html
<jp-color-picker label="Jersey color" name="jerseyColor" [formControl]="color" [presets]="presets" />
```

## Verification code entry

Use `JpVerificationCodeInput` for a code of four to eight digits.
The field accepts digits `0` through `9`.
The Angular form value is a string and keeps leading zeros.
The application verifies the code and controls submission.

| Input                  | Default or behavior                                               |
| ---------------------- | ----------------------------------------------------------------- |
| `length`               | `6`. An invalid setting uses `6`.                                 |
| `label`, `ariaLabel`   | Give the field an accessible name with `label` or `ariaLabel`.    |
| `hint`, `error`        | `error` replaces the hint and sets `aria-invalid`.                |
| `ariaDescribedBy`      | Adds external description IDs.                                    |
| `id`, `name`           | Set the native field ID and form name. The field generates an ID. |
| `required`, `invalid`  | Both default to `false`.                                          |
| `disabled`, `readonly` | Both default to `false`.                                          |
| `size`                 | `md`. Accepts `sm`, `md` and `lg`.                                |

The native text field uses `inputmode="numeric"` and `autocomplete="one-time-code"`.
Tab moves through the field once.
The field keeps digit order from left to right in right-to-left layouts.
The field removes spaces and hyphens from a paste.
If an edit contains other characters, the field keeps the previous value.
The field keeps extra digits so the user can correct the length.

An optional empty value is valid.
A required empty value gives the Angular error `required`.
A value with too few or too many digits gives `verificationCodeLength` with `requiredLength` and `actualLength`.
A form value with a different format gives `verificationCodeFormat`.
Changes to `required` or `length` request Angular validation again.

`completed` emits the string when a user edit changes the value to a code of the configured length.
Programmatic writes and resets update the field value quietly.
A native form reset restores the default value of a plain field.
If the field uses an Angular form control, a form reset applies that control's reset value.
Supply `name` to include the value in native `FormData`.
Browser support determines whether the device offers a code suggestion.

```ts
readonly code = new FormControl('', { nonNullable: true });
```

```html
<jp-verification-code-input label="Verification code" hint="Enter the code from the message." name="code" [formControl]="code" required />
```

## File selection and upload queue

`JpFileUpload` must have a label and accepts `items: JpUploadItem[]`.
Each item must have a unique ID, a browser `File` and a status.
Status values are `ready | uploading | complete | error`.
Progress and error text are optional.

| Picker input             | Default or behavior          |
| ------------------------ | ---------------------------- |
| `accept`                 | The file type filter.        |
| `multiple`               | `true`                       |
| `maxFiles`               | `10`                         |
| `maxBytes`               | `null`, with no size limit.  |
| hint/error, id, disabled | The existing field behavior. |

Negative limits become zero.
A non-finite file count uses the default of ten.
Selection validates case-insensitive extensions, exact MIME types or MIME wildcards, size and available queue capacity.
Existing queue items count toward capacity.
Valid files emit `filesSelected`.
Rejected files emit `filesRejected: JpUploadRejection[]` and remain visible as translated errors.

One selection can include valid and rejected files.
The JP selection button opens the system file chooser.
The file input stays visually hidden and resets so the same file can be selected again.
The component creates no previews, object URLs, file-content reads, network calls, hidden drop targets or simulated progress.
The Showcase and Storybook examples use local queue states and keep files on the device.

The Storybook example connects selection, removal, cancellation and retry to that queue.
Upload or retry starts one simulated request; completion updates the matching item.
Cancellation removes the item and cancels its pending completion.
Named loading and error stories stay unchanged until the user acts.

Completed and failed items announce the filename and result through a polite status region.
Progress changes do not produce these announcements.
When an action disappears, focus stays with the same file when possible.

Upload progress uses the existing progressbar.
Without a progress value, it shows indeterminate progress.
`action: JpUploadAction` emits remove, cancel or retry requests.
Cancel is available only during upload.
Retry is available only after failure.
Removal during upload is blocked.

The application controls queue updates, upload transport, cancellation, retries, duplicate files, actual progress and server validation.
The accept filter and client limits give feedback; they do not replace server security checks.

## Notifications and button combinations

`JpNotificationList` must have a label and accepts `JpNotification[]`.
Each notification must have a unique ID and a title.
Optional fields are description/group/unread/href/timeLabel/dateTime.
Groups follow first appearance; items keep their order within each group.
Read/unread state uses explicit text as well as color.
The component controls the All/Unread filter; the application controls item state.

Named native links keep link behavior.
Read actions emit `readChange: {id, unread}`.
Dismiss, mark-all and retry actions emit `dismissRequested`, `markAllRequested` and `retryRequested`.
Without existing items, loading shows a placeholder.
During refresh, existing notification rows stay visible and their actions become disabled.
Error, empty and empty-unread states have separate views.

If a synchronous application update removes the focused row, focus moves to a remaining row action or the selected filter.
Focus outside the list stays in place.
The application controls remote pagination, refresh, saved state, delayed removals and custom destinations.
Showcase demonstrates dismissal with focus at the inbox region.

Announce only changes that matter to the task.
Do not announce every new notification by default.

`JpButtonGroup` names a native group of projected controls.
It supports horizontal (default) and vertical layouts.
It uses normal Tab behavior, without a toolbar or roving-tabindex contract.

`JpToggleButton` must have a stable label.
It has a boolean CVA value, `aria-pressed`, disabled state and `pressedChange` output.

`JpSplitButton` must have a primary label and emits `primary` for the main action.
It accepts alternatives as `JpMenuAction[]` and emits `actionSelected` for their selection.
The separate menu trigger uses the existing dropdown behavior, including disabled actions, Escape and focus restoration.
Without alternatives, the menu trigger is disabled.

## Toolbar

`JpToolbar` groups horizontal actions in `jp-toolbar`.
It gives the toolbar one Tab stop when an enabled control is available.
See the [Toolbar stories](../libs/ui/src/lib/primitives/toolbar/toolbar.stories.ts).

| Input or output  | Type                         | Use                                                            |
| ---------------- | ---------------------------- | -------------------------------------------------------------- |
| `label`          | string                       | Required accessible name for the toolbar.                      |
| `actions`        | `readonly JpToolbarAction[]` | Ordered actions. The default is an empty array.                |
| `moreLabel`      | string                       | Label for the control and menu. The default is `More actions`. |
| `actionSelected` | string                       | The ID of the enabled action that the user selects.            |

Give each action a unique, stable `id` and a `label`.
Use `icon` for an optional `JpIconName`.
Set `disabled` to prevent selection of an action.
Set `pressed` to `true` or `false` to make an action a toggle.
Update `pressed` in the application when the user changes the toggle.

The toolbar keeps the order of its actions.
When space is limited, the last actions move into `More actions`.
On the server, all actions can wrap to more than one line.
The browser measures the toolbar before it moves actions into the menu.

Use Left Arrow and Right Arrow to move between enabled controls.
The arrows follow the displayed order in left-to-right and right-to-left layouts.
Use Home and End to move to the first and last controls.
When focus is in `More actions`, use Up Arrow and Down Arrow to move between actions.
Escape closes the menu and returns focus to `More actions`.
Tab and Shift+Tab close the menu and move focus out of the toolbar.

When a focused action moves into the menu, focus moves to `More actions`.
When an action with menu focus moves back to the toolbar, that action receives focus.

## Inline editing and announcements

`JpInlineEdit` has a controlled string `value`/`valueChange`.
It must have a label and an asynchronous `save: JpInlineSave` callback.
The callback receives `(nextValue, AbortSignal)` and resolves only after a successful save.
Edit focuses the labeled native input.
Enter submits; Escape cancels.
Required/maxLength and an optional `validate(value) => errorText` function run before the callback.

While a save is pending, the field is readonly and duplicate submissions are blocked.
The save button keeps its dimensions and shows a centered spinner.
Cancel remains available.

Failure keeps the draft and focuses the field for retry.
Success emits the value and restores Edit focus.
All default action/status text accepts per-instance overrides.
An unchanged value can be saved successfully.

Cancel, external value changes, disabling and destruction abort pending work and ignore stale results.
Pass the supplied signal to the transport to cancel the underlying work.
Without that signal, cancellation cannot undo a request already accepted by a server.
When `valueChange` emits, update the controlled value.

Place one `JpLiveAnnouncer` outlet in the application.
Inject `JpAnnouncer`.
`announce(text, 'polite' | 'assertive')` clears both persistent regions.
It then inserts the message on the next short timer.
This lets repeated identical messages qualify for announcement.
The latest pending message replaces an older pending message.

`clear()` cancels the pending announcement and clears the regions.
Service destruction cancels the timer.
Actual screen-reader delivery must have manual inspection.
Use polite announcements by default.
Use assertive announcements only for urgent errors.

Place `JpSkipLink` before repeated navigation.
Give `target` as an element ID without '#'.
The native link appears on focus and moves focus/scroll to the target.
On blur or teardown, it removes only the temporary tabindex it added.
Modified clicks and missing targets keep native link behavior.
The target must exist and be focusable or accept tabindex.

Showcase includes a component example.
In an application shell, place the link at the start of the page before navigation.

## Onboarding

`JpTeachingCallout` displays a named panel next to an element on the current page.
Project the callout text and actions into the component.
The application controls the `open` value.

| Input or output | Type                  | Default or behavior                                                          |
| --------------- | --------------------- | ---------------------------------------------------------------------------- |
| `open`          | `boolean`             | `false`                                                                      |
| `targetId`      | `string`              | Required. Supply the exact HTML element ID without `#`.                      |
| `title`         | `string`              | Required. Names the panel.                                                   |
| `opener`        | `HTMLElement \| null` | Captures the focused element at open when the input is `null`.               |
| `dismissLabel`  | `string`              | `JP_MESSAGES.onboarding.dismiss`                                             |
| `visitId`       | `string \| undefined` | Uses `targetId` when omitted. Supply a different value to start a new visit. |
| `openChange`    | `boolean`             | Emits `false` when the user dismisses the panel.                             |

Use a unique ID for each target.
The callout uses `JpDialog` when the target is missing, hidden, offscreen or has a duplicate ID.
If a visible target becomes unavailable, the current step moves to the modal.
The modal stays open until the user leaves the visit or the application closes the callout.
The component checks target visibility again for each new visit.

Focus starts at the anchored panel heading. Tab can move to other controls on the page.
In the modal, focus starts at Dismiss and Tab stays inside.
Escape dismisses the topmost registered overlay.
When the callout closes, focus returns to the opener if it is still available.
Set `opener` when application code starts the tour or when a pointer click leaves focus elsewhere.

`JpOnboardingTour` uses the callout for a sequence of steps on the same page.
Supply `steps` as an array of `JpOnboardingStep` values.
Each step has a stable, unique `id`, a `targetId`, a `title` and an optional `description`.
The application owns start, resume and persistence through `activeStepId`.

```html
<button #starter type="button" (click)="activeStepId = 'lineup'">Start tour</button>
<h2 id="lineup-target">Starting lineup</h2>
<jp-onboarding-tour [steps]="steps" [opener]="starter" [(activeStepId)]="activeStepId" (tourEnded)="recordOutcome($event)" />
```

The tour stays closed when `activeStepId` is `null` or unknown, or when step IDs are empty or repeated.
Previous and Next emit the adjacent ID through `activeStepIdChange`.
Finish, Skip tour and Dismiss request a `null` active step.
They emit `tourEnded` with `{ stepId, reason }` and the reason `finished`, `skipped` or `dismissed`.
An application input change closes the tour without a `tourEnded` event.
The optional `opener` takes the same value as on `JpTeachingCallout`.

Translate tour action labels and the progress sentence with `JP_MESSAGES.onboarding`.
Supply translated titles and descriptions in `steps`.
Server rendering keeps the initial callout shell hidden. The browser measures the target after the initial render.

All these APIs remain preview.
See [verification and inspection limits](qa/VERIFICATION.md) for browser, assistive-technology, SSR and hydration support.
