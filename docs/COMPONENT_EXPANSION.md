# Component expansion

Implemented October 4, 2026. These additions are **preview** APIs. They have
unit tests and Storybook examples; manual assistive-technology inspection remains
pending. Remaining inspection, promotion and release work is tracked in
[COMPONENT_EXPANSION_PLAN.md](../COMPONENT_EXPANSION_PLAN.md).

Explore Showcase `/component-expansion` or the corresponding `Primitives` stories.
Import public classes and types from `@jp-design-system/ui`. Styles use existing
semantic tokens and follow the containing accent/density settings.

The Card title precedes projected header content, such as a status label.
Its body uses 14px text. A footer border separates projected actions from the body.
Empty headers and footers are hidden.
The Card has no hover or selection effect of its own.
See the [Card reference review](../design-qa.md#card-reference-review) for the current design inspection.

## Foundations and navigation

| Export / selector                         | Contract                                                                                                                                                                                                             |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JpIcon` / `jp-icon`                      | Required `name: JpIconName`. `size: sm/md/lg` uses 16px/20px/24px in both densities and defaults to `lg`. An empty `label` makes the icon decorative. See [variants and color](content/ICONS.md#variants-and-color). |
| `JpLink` / `a[jpLink]`                    | A component on a native anchor. Keep `href`, `target`, `rel`, `download`, and Angular `RouterLink` on that same anchor; content is projected.                                                                        |
| `JpDivider` / `jp-divider`                | `orientation: horizontal/vertical` defaults to horizontal. `decorative` defaults to false; semantic separators expose orientation.                                                                                   |
| `JpDisclosure` / `jp-disclosure`          | Required `title`; two-way `[(open)]` defaults to false. Uses native details/summary and Enter/Space activation. Optional `name` sets native exclusive grouping.                                                      |
| `JpAccordion` / `jp-accordion`            | Required `label`; project disclosures. `multiple` defaults to false; `id` optionally supplies a stable group name. Exclusive grouping uses native details names.                                                     |
| `JpKeyboardHint` / `jp-keyboard-hint`     | Required readonly `keys` array rendered with native `kbd` elements. Presentation only; applications own shortcuts.                                                                                                   |
| `JpVisuallyHidden` / `[jpVisuallyHidden]` | Hides content visually while retaining it in the accessibility tree. Do not apply to interactive controls that must be visibly focusable.                                                                            |

See [Icons](content/ICONS.md) for the 100 glyph names, direction rules and Storybook examples.
Name an icon-only action on its button. Leave its icon decorative.

```html
<a jpLink [routerLink]="['/projects']">Projects</a>
<jp-accordion id="project-settings" label="Project settings">
  <jp-disclosure title="General">General settings</jp-disclosure>
  <jp-disclosure title="Advanced">Advanced settings</jp-disclosure>
</jp-accordion>
```

Import `RouterLink` from `@angular/router` alongside `JpLink` for the first example.
A disclosure title is its native summary label; it does not assign a document
heading level. Use surrounding headings to organize longer sections.

## Identity and measurements

| Export          | Contract                                                                                                                                                                                                                                                |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JpAvatar`      | Required non-empty `name`; optional `src`; `size: sm/md/lg` defaults to md. Failed images fall back to first/last initials; changing `src` retries the image. No image HTML is accepted.                                                                |
| `JpAvatarGroup` | Required `label`; `people: readonly JpAvatarPerson[]`; `max` defaults to 4, with a minimum of 1. The overflow button opens the full member list. `overflowLabel(count)` supplies visible text; `overflowAriaLabel(count)` supplies its accessible name. |
| `JpStatusDot`   | `tone: neutral/success/warning/error/info`, default neutral. `label` names meaningful status; empty labels make it decorative. Include visible status text when color alone would be ambiguous.                                                         |
| `JpSpinner`     | `label` defaults to localized loading text, `size` defaults to sm. `decorative=true` suppresses its status announcement. Reduced motion stops rotation.                                                                                                 |
| `JpMeter`       | Required `label`; `value=0`, `min=0`, `max=100`; optional `valueText`. Clamps values and repairs invalid bounds. Represents a measurement, not operation progress.                                                                                      |

`JpAvatarPerson` contains `id`, `name`, and optional `src`. IDs must be unique.
Avatars are presentation; consumers can place them inside named links or buttons.

The avatar-group overflow button opens a named popover with every member.
Focus moves into the member list when it opens.
Escape and an outside pointer close the list.
When focus is inside the closing list, it returns to the overflow button.
`overflowAriaLabel(count)` defaults to `JP_MESSAGES.overflow.more`.

Illustration examples use local files and retain the initials fallback for failed images.
See the [illustration source record](../apps/showcase/public/example-illustrations/README.md).

## Ratings

Use [`JpRating`](../libs/ui/src/lib/primitives/rating/rating.stories.ts) to collect a score.
Use [`JpRatingDisplay`](../libs/ui/src/lib/primitives/rating/rating-display.stories.ts) to show a score or average.
Both components use the original JP star glyph and the current theme, accent, and density.

### jp-rating

Bind `jp-rating` to an Angular form control that holds a whole number from `1` through `max`, or `null`.
The view shows empty stars when the form value is `null` or outside the supported scale.
The control uses a native radio group with one tab stop.
Supply a visible `label` when possible.

| Input         | Type                        | Default                        | Behavior                                                                  |
| ------------- | --------------------------- | ------------------------------ | ------------------------------------------------------------------------- |
| `label`       | string                      | empty                          | Names the group with a visible legend.                                    |
| `ariaLabel`   | string                      | `Rating`                       | Names the group when the legend is empty.                                 |
| `id`          | string                      | generated                      | Sets the group ID and the prefix for its label, options, hint, and error. |
| `name`        | string                      | generated                      | Sets the native radio name and the `FormData` key.                        |
| `max`         | number                      | `5`                            | Sets the number of stars from `2` through `10`.                           |
| `clearable`   | boolean                     | `false`                        | Adds a clear button for an optional rating.                               |
| `clearLabel`  | string                      | `Clear rating`                 | Sets the clear button text.                                               |
| `optionLabel` | `(value: number) => string` | `1 star`, `2 stars`, and so on | Names each radio option.                                                  |
| `readonly`    | boolean                     | `false`                        | Keeps the group focusable and prevents changes.                           |
| `disabled`    | boolean                     | `false`                        | Disables the radios and clear button.                                     |
| `required`    | boolean                     | `false`                        | Requires a selection in the editable group.                               |
| `hint`        | string                      | empty                          | Describes the group.                                                      |
| `error`       | string                      | empty                          | Marks the group invalid and replaces the hint.                            |
| `invalid`     | boolean                     | `false`                        | Marks the group invalid.                                                  |

A finite `max` value is truncated to a whole number and limited to the supported scale.
A non-finite `max` uses `5`.
Give each rating a different name if you set more than one name in the same form.
The selected radio supplies its score as a string to `FormData`.
An empty or disabled rating has no entry.

Tab enters the group at the selected star or at the first star if the rating is empty.
Use Space to select the focused star.
Use the arrow keys to move focus and select with wraparound.
In a right-to-left layout, the horizontal arrow keys follow the direction of the stars.
Home selects the first star and End selects the last star.
The clear button sets the value to `null` and moves focus to the first star.

### jp-rating-display

The display has no tab stop.
It exposes one accessible name with the value and maximum.
A fractional value fills part of a star from the start edge of the writing direction.

| Input       | Type             | Default | Behavior                                                             |
| ----------- | ---------------- | ------- | -------------------------------------------------------------------- |
| `value`     | number or `null` | `null`  | Shows an empty rating for `null` or a non-finite value.              |
| `max`       | number           | `5`     | Uses the same scale limits as `jp-rating`.                           |
| `label`     | string           | empty   | Adds context to the accessible name.                                 |
| `valueText` | string           | empty   | Replaces the visible value text and its part of the accessible name. |

The display limits a finite value to the range from `0` through `max`.
It shows “Not rated” for an empty value and a numeric score for zero.
The default score text uses number formatting from Angular's `LOCALE_ID`.
Supply `valueText` to translate the full score phrase.

```html
<jp-rating label="Ballpark experience" name="ballpark" [formControl]="score" clearable /> <jp-rating-display label="Fan rating" [value]="3.5" />
```

## Structured content

| Export               | Contract                                                                                                                                                                                                                          |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JpDescriptionList`  | Required readonly `items: JpDescriptionItem[]`, each with unique `term` and string/number `description`. Native dl/dt/dd semantics; stacks at narrow widths.                                                                      |
| `JpCard`             | Optional `title`; `headingLevel` defaults to h2. Header content projects through `[jpCardHeader]`, actions through `[jpCardActions]`, and default content into the body. Native article; no implicit click or selection behavior. |
| `JpPageHeader`       | Required `title`; optional `description`; `headingLevel` defaults to h1. Slots: `[jpPageBreadcrumbs]`, `[jpPageMeta]`, `[jpPageActions]`. Actions wrap at narrow widths.                                                          |
| `JpList`             | Required readonly `items: JpListItem[]`, each with unique `id`, `title`, optional `description`/`meta`. Keeps native ul/li structure.                                                                                             |
| `JpListItemTemplate` | Optional `ng-template[jpListItem]` projects custom list content with typed `let-item` context. The list owns the li element.                                                                                                      |

```html
<jp-card title="Project" headingLevel="h2">
  <jp-description-list [items]="projectDetails" />
  <jp-button jpCardActions>Edit project</jp-button>
</jp-card>
<jp-list [items]="projects">
  <ng-template jpListItem let-item>
    <a jpLink [href]="'/projects/' + item.id">{{ item.title }}</a>
  </ng-template>
</jp-list>
```

## Forms

| Export               | Contract                                                                                                                                                                                                    |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JpFormField`        | Required `controlId` and `label`; optional `hint`, `error`, `required`. Exposes `describedBy()` for custom controls. Hint and error can both be described.                                                  |
| `JpFieldControl`     | Apply `[jpFieldControl]` to a native input/select/textarea inside a form field. Associates its ID, descriptions, invalid and required accessibility state. `ariaDescribedBy` adds external description IDs. |
| `JpFormSection`      | Required `legend`; optional `id`, `hint`, `error`, `disabled`. Native fieldset groups projected controls.                                                                                                   |
| `JpCheckboxGroup`    | Required `label` and readonly `options: JpChoiceOption[]`. CVA value is a readonly string array. Independent native checkboxes; flat groups only.                                                           |
| `JpSegmentedControl` | Required `label` and readonly `options: JpChoiceOption[]`. CVA value is a string. Native radio group for one form value; browser radio keyboard interaction.                                                |
| `JpMultiSelect`      | Required `label` and readonly `options: JpChoiceOption[]`. CVA value is a readonly string array. Search, chips, multi-select listbox, disabled options, loading/empty states, and top-layer positioning.    |
| `JpSearchField`      | Inherits the full JpInput API; defaults to search type and `clearable=true`. Clear updates the form value and returns focus to the input.                                                                   |
| `JpPasswordField`    | Inherits the full JpInput API; defaults to password type and `revealPassword=true`. Reveal changes visibility without altering the form value.                                                              |

`JpChoiceOption` contains unique `value`, `label`, and optional `disabled`. Groups support `id`, `hint`, `error`, and `disabled`. Multi-select additionally supports `required`, `placeholder`, `loading`, `loadingText`, and `emptyText`. Unknown selected values remain in the form value and use that value as fallback chip text.

Search text never replaces the committed selection. Arrow keys move among enabled options; Home/End jump; Enter toggles; Escape/Tab dismiss. Selection does not dismiss the listbox.

All new CVA controls work with reactive forms and ngModel. Applications own
validation and submission; use Angular validators for required multi-selection
or group constraints. These group controls do not serialize selection to native
hidden form fields. Disable Angular controls/groups to change their form-model
state; `JpFormSection.disabled` only supplies native fieldset disabling.
`JpFieldControl` supplies ARIA required state; bind native `required` separately
when browser constraint validation is intended.

Existing `JpInput` also gains `ariaDescribedBy`, `clearable`, `revealPassword`,
`clearLabel`, `showPasswordLabel`, and `hidePasswordLabel`. Existing defaults
keep search clearing and password reveal off.

```html
<jp-form-field #field controlId="email" label="Email" hint="Use your work address" [error]="emailError" required>
  <jp-input id="email" type="email" formControlName="email" [ariaDescribedBy]="field.describedBy() || ''" [invalid]="!!emailError" />
</jp-form-field>
<jp-form-field controlId="project-key" label="Project key">
  <input jpFieldControl type="text" />
</jp-form-field>
<jp-checkbox-group label="Notifications" [options]="channels" formControlName="channels" />
<jp-multi-select label="Reviewers" [options]="people" formControlName="reviewers" />
```

## Feedback and overlays

| Export           | Contract                                                                                                                                                                                                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JpErrorSummary` | Required readonly `errors: JpFieldError[]`, each with `controlId` and `message`. Localized `title`; optional `id`. Renders only when errors exist. Public `focus()` lets submission flows move focus deliberately. Links focus the native control or the first focusable descendant of a wrapper. |
| `JpBanner`       | Required `title`; optional `message`; info/success/warning/error `tone` defaults to info. `dismissible=false`, `announce=false`. Emits `dismissed`; the consumer removes the banner. Actions project through `[jpBannerActions]`.                                                                 |
| `JpDrawer`       | Required `title`; controlled `open`/`openChange`. Logical `side: start/end/bottom` defaults to end. Localized `closeLabel`. Actions project through `[jpDrawerActions]`.                                                                                                                          |

Drawers reuse the native top-layer dialog, focus trap, nested dismissal,
backdrop handling, and focus restoration. `JpDialog.placement` now supports
`center/start/end/bottom`; its default remains center. Drawers are modal; a
persistent non-modal side panel is a separate future pattern.
Modal drawers also lock background document scrolling.
Closing a nested drawer keeps the parent dialog's scroll lock.

Banner announcements are optional. Persistent page notices default to named
regions; dynamic announced errors use alert, other tones use status. Error
summaries do not automatically focus on every field edit; call `focus()` after
rendering a failed submission. Avoid duplicate announcements in the surrounding
application.

Additional default copy is configurable through `provideJpMessages`:
`forms.errorSummary`, `forms.clearSearch`, `forms.showPassword`,
`forms.hidePassword`, `banner.dismiss`, and `drawer.close`.

## Verification and remaining limits

- Unit suites cover forms, disabled/touched state, selection, descriptions,
  focus targets, image recovery, measurement bounds, and controlled dismissal.
- Storybook includes defaults and relevant disabled/error/loading variants.
- Showcase exercises compositions outside Storybook. Its component expansion
  route is lazy-loaded; the recipes page is also lazy-loaded to keep the initial bundle within its existing budget.
- Browser regressions cover Chromium/Firefox/WebKit keyboard flows, validation recovery,
  drawer focus, multi-selection, rendered/open-state axe checks, and mobile RTL.
- Eight macOS Chromium visual baselines cover accents/densities, mobile LTR/RTL,
  and desktop/mobile drawer layouts.
- The isolated package consumer imports every new component and compiles
  templates and form bindings from built tarballs.
- Manual screen-reader inspection and Windows forced-colors inspection remain pending.
  Native exclusive disclosure grouping uses native details-name behavior in the
  supported browser versions.
  See [Support](localization/SUPPORT.md#ssr-and-hydration) for server rendering and hydration requirements.

## Product tools: second batch

These nine components and the inline-code directive are preview APIs owned by
JP maintainers. Showcase `/product-tools` contains a working consumer
composition; all classes and types below are exported from the UI package.

| Export / selector                       | Inputs and behavior                                                                                                                                                                                                                                                                |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JpChecklist` / `jp-checklist`          | Required `label` and readonly `items: JpChecklistItem[]`. CVA value: readonly array of **leaf IDs**. Nested native lists and checkboxes; completed count considers leaf tasks only.                                                                                                |
| `JpStepper` / `jp-stepper`              | Required `label`, readonly `steps: JpStep[]`, and `currentId`. `navigable=false`; when true, enabled native buttons emit `stepSelected(id)`. The consumer updates currentId.                                                                                                       |
| `JpNumberStepper` / `jp-number-stepper` | Required `label`. CVA value: `number \| null`. Native number field, plus/minus buttons, `min/max=null`, `step=1`, `readonly/disabled=false`, `id/name/hint/error=''`.                                                                                                              |
| `JpSlider` / `jp-slider`                | Required `label`. Numeric CVA. Same numeric inputs as number stepper; unset min/max produce 0–100. `showNumberInput=true` supplies an exact-value alternative. `valueText(value)` defaults to String(value).                                                                       |
| `JpRangeSlider` / `jp-range-slider`     | Required `label`. CVA value: readonly tuple `JpRangeValue = [number, number]`. Defaults min=0, max=100, step=1. Localizable `lowerLabel/upperLabel`; `showNumberInputs=true`; `valueText(value)`, `id/hint/error`, disabled/readonly.                                              |
| `JpTimeline` / `jp-timeline`            | Required `label` and readonly `events: JpTimelineEvent[]`. Keeps supplied order. Optional emptyText. No sorting, fetching, or live announcements.                                                                                                                                  |
| `JpOverflowChip` / `jp-overflow-chip`   | Required `label` and readonly `items: JpOverflowItem[]`. Displays +N, opens a named popover with every hidden item, closes on Escape/outside pointer, and restores focus if it was inside the closing panel. Empty items omit the action. `moreLabel(count)` localizes the action. |
| `JpCopyButton` / `jp-copy-button`       | Required plain `text`. Optional disabled and label/pendingLabel/successLabel/failureLabel. Emits copied or copyFailed after the clipboard promise settles. Prevents duplicate pending requests.                                                                                    |
| `JpCodeBlock` / `jp-code-block`         | Required plain `code` and `label`; optional `language`. `copyable` and `highlight` default to true. Uses escaped text, keyboard scrolling and selectable source. JavaScript, TypeScript and JSON support basic syntax colors.                                                      |
| `JpInlineCode` / `code[jpInlineCode]`   | Token typography and surface on a native inline code element; project escaped text.                                                                                                                                                                                                |

Checklist item shape: unique `id`, `label`, optional `description`, `disabled`,
and readonly `children`. A parent checks all enabled descendant leaves.
Disabled descendants keep their current completion, including when a parent
toggles; a disabled parent disables its whole subtree. A parent is checked only
when every descendant leaf is complete, and mixed when some are complete.
Unknown external IDs are kept in the form value but do not count as tasks.
`summaryLabel({ completed, total })` and emptyText are localizable.

Step shape: unique `id`, `label`, optional description, disabled, and state
`upcoming/complete/error`. The current step uses aria-current=step; completed
and error states include text, with configurable completeLabel/errorLabel.
The consumer owns step validation, which steps can be visited, and asynchronous
save behavior. The Showcase wizard blocks invalid progression, focuses an
error summary, keeps values on Back, and focuses the new step heading.

Number stepper button actions align to a grid anchored at min (or zero), clamp
to bounds, and avoid visible floating-point artifacts for ordinary decimals.
From an empty value, either button starts at zero clamped to the available
bounds. Typed out-of-range values remain available for validation; clearing
produces null. Applications supply Angular required/min/max/custom validators.
Native number entry follows the browser's numeric editing rules; the component
does not parse localized grouped numbers, currencies, or units.

Sliders use native range keyboard and pointer/touch behavior. Number alternatives commit on change/blur. Display and user changes snap to the step grid anchored at min; an off-grid max resolves to the last full step. External values normalize for display without silently mutating the Angular form model.

Missing slider values display min; missing range values display the full valid interval. Reversed external range endpoints sort for display; user changes cannot cross the other endpoint. Handles remain separately labeled and tab into both controls. The range is two native tracks, not an overlapping graphical track.

Invalid bounds/steps fall back to usable defaults. Each control supports CVA disabled/touched state. Read-only slider tracks are disabled; numeric alternatives remain readable.

Timeline event shape: unique id, title, optional description, timeLabel, dateTime.
The app formats visible times with its own locale and time zone. An ISO dateTime
renders a native time element; relative labels without dateTime render text.
Overflow items contain unique id, label, and optional href; the app owns URLs
and permissions. This component does not measure row fit automatically: the
consumer supplies the items it decided to hide.

Copying uses the browser Clipboard API in a secure context. Denied or unavailable
access produces visible, polite failure feedback and lets the user try again. The library
does not request permissions, emulate clipboard writes, or claim success after
failure. Keep code selectable for manual copying. Changing text resets feedback
and suppresses stale completion.

Code blocks use basic syntax colors for JavaScript, TypeScript and JSON.
Language names accept `js`, `javascript`, `ts`, `typescript` and `json`, without case sensitivity.
Set `highlight` to false for plain text.
Unknown languages also use plain text.
Source beyond 50,000 characters or 5,000 text segments uses plain text to limit rendering work.

The syntax colors use a small lexical scanner, not a complete language parser.
It recognizes comments, quoted strings, selected keywords and numbers.
Angular text interpolation preserves escaping, and Copy uses the original source.
Line numbers and executable code examples remain outside this API.

Use `provideJpMessages` to configure these additional message defaults:

- `checklist.completed` and `checklist.empty`
- `stepper.complete` and `stepper.error`
- `numberStepper.increase` and `numberStepper.decrease`
- `rangeSlider.lower` and `rangeSlider.upper`
- `timeline.empty`
- `copy.action`, `copy.pending`, `copy.success` and `copy.failure`
- `overflow.more`

Use `valueText` and application-formatted timeline labels for numbers and dates in the selected locale.

```html
<jp-checklist label="Release tasks" [items]="tasks" [formControl]="completed" />
<jp-number-stepper label="Seats" [min]="1" [max]="10" [formControl]="seats" />
<jp-range-slider label="Budget" lowerLabel="From" upperLabel="To" [formControl]="budget" />
<jp-code-block label="Install" language="Shell" code="npm install @jp-design-system/ui" />
```

Chromium, Firefox and WebKit tests exercise wizard recovery, native slider keys, range boundaries, nested completion and overflow focus. They include WCAG 2.1 A/AA checks for closed, open and error states. Clipboard denial/retry uses a controlled boundary in browser
tests; manual permission behavior remains browser-owned. Manual screen-reader
and physical touch-device inspection remain pending.

## Formatted number field

Use `JpFormattedNumberField` for decimal, currency, and percent entry.
Import it from `@jp-design-system/ui`.
Use `FormControl<string | null>` or `ngModel`.

| Input                              | Behavior                                                                                                       |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `format`                           | `decimal`, `currency`, or `percent`. The default is `decimal`.                                                 |
| `locale`                           | The number locale. The default is the Angular `LOCALE_ID`.                                                     |
| `currency`                         | Set a three-letter currency code for currency format.                                                          |
| `min`, `max`                       | Inclusive bounds in model units. Supply decimal strings or `null`.                                             |
| `minimumFractionDigits`            | Display padding from 0 to 100. Currency uses its usual precision by default. Decimal and percent default to 0. |
| `maximumFractionDigits`            | Optional limit in display units. The default `null` permits any precision.                                     |
| `label`, `ariaLabel`               | Set a visible label or give the field an accessible name.                                                      |
| `id`, `name`                       | Set the native field ID or the name for `FormData`.                                                            |
| `hint`, `error`, `ariaDescribedBy` | Add a hint, error, or external description.                                                                    |
| `required`, `readonly`, `disabled` | These inputs default to false.                                                                                 |
| `size`                             | `sm`, `md`, or `lg`. The default is `md`.                                                                      |

On input, the field emits an ASCII decimal string with a period as the decimal separator.
It removes redundant leading and trailing zeros. Negative zero becomes `"0"`.
If the application writes a decimal string, the field normalizes it for display and `FormData`.
The value in the Angular form comes from the application until the user edits the field.

With percent format, the model holds a ratio.
For example, `"0.125"` appears as `12.5%` with locale `en-US`.
The field preserves every significant digit.

Enter plain digits with the locale decimal separator, or paste a value in the current format.
Use the locale grouping pattern when you enter group separators.
The field also accepts ASCII digits in a locale with other digits.
On focus, the field removes group separators and currency or percent symbols from a formatted value.
On blur, the field formats a valid value and keeps invalid text available for correction.

Empty or incomplete text gives `null` to the form.
Invalid text also sets the Angular `formattedNumber` error.

Bounds and the maximum precision apply without rounding.
The precision limit counts digits after redundant trailing zeros are removed.
If a value exceeds a limit, the exact value stays in the Angular model for validation.
Check `formattedNumber.reason` for `format`, `min`, `max`, `precision`, or `configuration`.
The component uses `JP_MESSAGES.forms` for built-in error messages.

If the field has a name, `FormData` contains one canonical value for a valid entry.
Empty, invalid, and disabled fields give no entry.
A valid read-only field still gives its value.
A reset clears the draft and restores the Angular reset value.
A native form without an Angular control resets the field to empty.

```html
<jp-formatted-number-field label="Invoice total" name="total" locale="de-DE" format="currency" currency="EUR" min="0" [maximumFractionDigits]="3" [formControl]="total" />
```

## Third batch — everyday workflows

Thirteen further components and `JpAnnouncer` implement the remaining everyday-product entries. See [the complete contracts](WORKFLOW_COMPONENTS.md) and [verification](qa/VERIFICATION.md). Native date/time UI, transport ownership and manual accessibility limits are explicit.
