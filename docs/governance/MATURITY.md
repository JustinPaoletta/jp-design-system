# Maturity

Support level for every public export in `libs/ui/src/index.ts` and for the
`@jp-design-system/tokens` package entries.

Inventory date: October 8, 2026. Owner for every row: **JP maintainers**.
The repository does not name a per-component owner.

Evidence rule used here:

- A rendered `jp-*` component must have a unit test and Storybook example for `stable` status.
  It must also have no recorded preview gap.
- A behavior directive may be `stable` with a unit spec and no standalone story
  when a host story already mounts it. `JpFocusTrap` is that case: `focus-trap.spec.ts`
  covers it, and dialog stories mount it.
- Token helpers and generated CSS are `stable` when a unit spec or
  `npm run tokens:check` covers them.
- An export with neither a spec nor a story is not `stable`.

`preview` in this file means a recorded gap. Those classes still have a spec
and a story.

---

## Levels

### experimental

Public, and allowed to change or disappear in any pre-1.0 release. A changelog
note is still required if a consumer could have imported it. The deprecation
window in [COMPATIBILITY.md](./COMPATIBILITY.md) does not apply until the export
is promoted.

Use this level when a spec or a story is missing, or when the API is still being
proven. **Count today: 0.**

### preview

Supported for product use. Spec and story exist. Breaking changes follow the
deprecation window.

Use this level for an unapproved behavior or a known limit.
Fixed text without an input or message override is also a preview gap.

### stable

The supported contract. Spec and story exist for visual classes. Defaults and
limitations in [PRIMITIVES.md](../PRIMITIVES.md) are the API. Pre-1.0 breaks
still follow [COMPATIBILITY.md](./COMPATIBILITY.md).

### deprecated

Scheduled for removal under the window in [COMPATIBILITY.md](./COMPATIBILITY.md).
Still exported. Do not use it in new templates.

---

## Summary

Public **classes** (components, directives, services) from `libs/ui/src/index.ts`:

| Maturity     | Classes |
| ------------ | ------: |
| stable       |      36 |
| preview      |      86 |
| experimental |       0 |
| deprecated   |       1 |
| **Total**    | **123** |

Token package design entries (`libs/tokens/package.distribution.json`):

| Maturity     | Entries |
| ------------ | ------: |
| stable       |       4 |
| preview      |       0 |
| experimental |       0 |
| deprecated   |       0 |

The four token entries are `.`, `./tokens.css`, `./tokens.compact.css`, and
`./tokens.json`. `./package.json` is package metadata, not a token API.

Supporting consts, functions, and types are listed below. They share the
maturity of the class or package entry they belong to. Tooltip placement types
and `JpComboboxOption` / `JpTableFilter` are `preview`. The shared layout,
type, control, toast, and assistant vocabulary is `stable`.

---

## Stable classes

Limitations are boundaries already in the source or in
[PRIMITIVES.md](../PRIMITIVES.md). They are not unfinished tests.

| Export               | Spec                         | Story                                       | Limitation                                                                                                                                                                                                                                     |
| -------------------- | ---------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JpBox`              | `box.spec.ts`                | `box.stories.ts`                            | Padding and max-width only. No border or background.                                                                                                                                                                                           |
| `JpStack`            | `stack.spec.ts`              | `stack.stories.ts`                          | Vertical flex only.                                                                                                                                                                                                                            |
| `JpInline`           | `inline.spec.ts`             | `inline.stories.ts`                         | `wrap` defaults to `true`.                                                                                                                                                                                                                     |
| `JpGrid`             | `grid.spec.ts`               | `grid.stories.ts`                           | Columns are `1`, `2`, `3`, `4`, `6`.                                                                                                                                                                                                           |
| `JpSurface`          | `surface.spec.ts`            | `surface.stories.ts`                        | Elevation is token tone, not a heavy shadow.                                                                                                                                                                                                   |
| `JpText`             | `text.spec.ts`               | `text.stories.ts`                           | `as` and `size` are independent. Truncation must have a bounded container.                                                                                                                                                                     |
| `JpHeading`          | `heading.spec.ts`            | `heading.stories.ts`                        | `as` sets the heading level. Optional `size` changes the visual size. Without `size`, the heading level selects its size token.                                                                                                                |
| `JpAppShellNavItem`  | `app-shell-nav-item.spec.ts` | `app-shell-nav-item.stories.ts`             | `href` null on an anchor falls back to `#`. Disabled is non-interactive. Icon slot `[jpAppShellNavIcon]` is not its own class. Also exports `JP_APP_SHELL_NAV_ITEM_TAGS`, `JpAppShellNavItemTag`.                                              |
| `JpButton`           | `button.spec.ts`             | `button.stories.ts`                         | Not a CVA control. `loadingLabel` defaults to `Loading` and is an input.                                                                                                                                                                       |
| `JpIconButton`       | `icon-button.spec.ts`        | `icon-button.stories.ts`                    | `ariaLabel` is required. Glyph is projected.                                                                                                                                                                                                   |
| `JpInput`            | `input.spec.ts`              | `input.stories.ts`                          | CVA value is `string`. Pass `id` when the application needs a fixed reference.                                                                                                                                                                 |
| `JpTextarea`         | `textarea.spec.ts`           | `textarea.stories.ts`                       | Hydration reuses the generated ID.                                                                                                                                                                                                             |
| `JpSelect`           | `select.spec.ts`             | `select.stories.ts`                         | Themed combobox and listbox. Hidden native control retains form submission and validation. Also exports `JpSelectOption`.                                                                                                                      |
| `JpCheckbox`         | `checkbox.spec.ts`           | `checkbox.stories.ts`                       | `indeterminate` sets the native mixed state. The form value stays boolean.                                                                                                                                                                     |
| `JpSwitch`           | `switch.spec.ts`             | `switch.stories.ts`                         | `role="switch"`.                                                                                                                                                                                                                               |
| `JpRadioGroup`       | `radio-group.spec.ts`        | `radio-group.stories.ts`                    | Native radios. Also exports `JpRadioOption`. Disabled options cannot be selected.                                                                                                                                                              |
| `JpBadge`            | `badge.spec.ts`              | `badge.stories.ts`                          | Presentational. Not a button.                                                                                                                                                                                                                  |
| `JpEmptyState`       | `empty-state.spec.ts`        | `empty-state.stories.ts`                    | Host is `role="status"`. Icon slot `[jpEmptyStateIcon]` is not its own class.                                                                                                                                                                  |
| `JpTable`            | `table.spec.ts`              | `table.stories.ts`                          | Does not sort, filter, or fetch. Consumers own rows. `sort` cycles asc → desc → null. Also exports `JpTableCellDef`, `JpTableRowKey`, `JpTableSort`, `JpSortableTableColumn`, `JpTableCellContext`. Cell template: `ng-template[jpTableCell]`. |
| `JpTableCellDef`     | `table.spec.ts`              | `table.stories.ts`                          | Directive on `ng-template[jpTableCell]`.                                                                                                                                                                                                       |
| `JpToast`            | `toast.spec.ts`              | `toast.stories.ts`                          | Presentational `role="status"`.                                                                                                                                                                                                                |
| `JpToastOutlet`      | `toast.spec.ts`              | `toast.stories.ts`                          | Place once near the app root.                                                                                                                                                                                                                  |
| `JpToastService`     | `toast.spec.ts`              | `toast.stories.ts`                          | `providedIn: 'root'`. Auto-dismiss uses `window.setTimeout` (default 4000ms) and is skipped when `window` is undefined. `clear()` exists.                                                                                                      |
| `JpSkeleton`         | `skeleton.spec.ts`           | `skeleton.stories.ts`                       | Decorative `aria-hidden`. The app sets `aria-busy` and a status.                                                                                                                                                                               |
| `JpProgress`         | `progress.spec.ts`           | `progress.stories.ts`                       | `role="progressbar"`. `value` null is indeterminate. `label` defaults to `Loading` and is an input.                                                                                                                                            |
| `JpInlineAlert`      | `inline-alert.spec.ts`       | `inline-alert.stories.ts`                   | Error is `role="alert"`; other tones are `role="status"`. The app owns retry. Also exports `JP_INLINE_ALERT_TONES`, `JpInlineAlertTone`.                                                                                                       |
| `JpTabs`             | `tabs.spec.ts`               | `tabs.stories.ts`                           | Manual activation. Inactive panels stay instantiated. Horizontal arrows follow RTL. Also exports `JpTab`.                                                                                                                                      |
| `JpTabPanel`         | `tabs.spec.ts`               | `tabs.stories.ts`                           | `ng-template[jpTabPanel]`.                                                                                                                                                                                                                     |
| `JpBreadcrumbs`      | `breadcrumbs.spec.ts`        | `breadcrumbs.stories.ts`                    | The last item is always current-page text. Also exports `JpBreadcrumb`.                                                                                                                                                                        |
| `JpAssistantService` | `assistant.spec.ts`          | `assistant.stories.ts`                      | No network, persistence, or Markdown. Plain text only. Also exports `JpAssistantResponseStatus`, `JpAssistantResponseMessage`.                                                                                                                 |
| `JpAssistantTrigger` | `assistant.spec.ts`          | `assistant.stories.ts`                      | Attribute `[jpAssistantTrigger]`. Opens through the service.                                                                                                                                                                                   |
| `JpAssistantPanel`   | `assistant.spec.ts`          | `assistant.stories.ts`                      | Label defaults (`JP Assistant`, `Send`, `Stop response`, and the others in [PRIMITIVES.md](../PRIMITIVES.md)) are inputs. Desktop dock, mobile scrim. Hydration reuses the generated composer ID.                                              |
| `JpFocusTrap`        | `focus-trap.spec.ts`         | Used by dialog stories; no standalone story | Attribute `[jpFocusTrap]`. Tab moves programmatically because WebKit can skip buttons. Also exports `JP_FOCUSABLE_SELECTOR`, `getFocusableElements`, `focusFirstElement`, `trapTabKey`.                                                        |
| `JpPagination`       | `pagination.spec.ts`         | `pagination.stories.ts`                     | Built-in labels and summaries come from `JP_MESSAGES`. `label` still overrides the nav name. The consumer owns fetching.                                                                                                                       |
| `JpTableToolbar`     | `table-toolbar.spec.ts`      | `table-toolbar.stories.ts`                  | Built-in copy comes from `JP_MESSAGES`. Slots `[jpTableSearch]`, `[jpTableFilters]`, `[jpTableActions]`, `[jpTableBulkActions]` are not exported directives. Also exports `JpTableFilter`.                                                     |
| `JpAssistantMessage` | `assistant.spec.ts`          | `assistant.stories.ts`                      | Role names come from `JP_MESSAGES.assistant.roles`. `messageRole` is intentionally not the HTML `role` attribute. Content is interpolated plain text.                                                                                          |

Paths sit under `libs/ui/src/lib/primitives/` unless noted. `JpFocusTrap` is
under `primitives/shared/`.

---

## Preview classes

Each row has a spec and a story. The gap is why it is not `stable`.

| Export               | Spec                       | Story                         | Why preview                                                                                                                                                                                                                                                                                                                                                             |
| -------------------- | -------------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JpAppShell`         | `app-shell.spec.ts`        | `app-shell.stories.ts`        | Chrome strings come from `JP_MESSAGES`. The mobile query is the literal `(max-width: 48rem)` in `app-shell.ts`, parallel to `--jp-layout-shell-mobile-max`, not read from the token. Each instance generates its own `sidebarId`. Multiple mobile shells still need consumer inspection. Slots `[jpAppShellSidebar]` and `[jpAppShellMain]` are selectors, not classes. |
| `JpDialog`           | `dialog.spec.ts`           | `dialog.stories.ts`           | Native `<dialog>` and `showModal()`. The spec covers backdrop dismissal, the `cancel` event, and `showModal` races. [PRIMITIVES.md](../PRIMITIVES.md) states that browsers without the native top layer use a fallback and that full clipping and inert parity is not claimed. `titleId` is `Math.random()` and there is no id input.                                   |
| `JpDialogActions`    | `dialog.spec.ts`           | `dialog.stories.ts`           | Slot directive `[jpDialogActions]`. Same support boundary as `JpDialog`.                                                                                                                                                                                                                                                                                                |
| `JpPopover`          | `popover.spec.ts`          | `popover.stories.ts`          | Positioning goes through `positionOverlay`, which uses `popover="manual"` for native opening. Fallback removes that attribute when `showPopover` is missing or fails. Same parity limit as dialog. `contentId` is `Math.random()`.                                                                                                                                      |
| `JpPopoverTrigger`   | `popover.spec.ts`          | `popover.stories.ts`          | `[jpPopoverTrigger]`.                                                                                                                                                                                                                                                                                                                                                   |
| `JpPopoverContent`   | `popover.spec.ts`          | `popover.stories.ts`          | `[jpPopoverContent]` with `role="region"`.                                                                                                                                                                                                                                                                                                                              |
| `JpDropdownMenu`     | `dropdown-menu.spec.ts`    | `dropdown-menu.stories.ts`    | Same native popover positioning. `menuId` is `Math.random()`.                                                                                                                                                                                                                                                                                                           |
| `JpDropdownTrigger`  | `dropdown-menu.spec.ts`    | `dropdown-menu.stories.ts`    | `[jpDropdownTrigger]`, `aria-haspopup="menu"`.                                                                                                                                                                                                                                                                                                                          |
| `JpDropdownMenuItem` | `dropdown-menu.spec.ts`    | `dropdown-menu.stories.ts`    | `button[jpDropdownMenuItem]`. Enter and Space use native button activation.                                                                                                                                                                                                                                                                                             |
| `JpTooltip`          | `tooltip.spec.ts`          | `tooltip.stories.ts`          | Same `positionOverlay` path. Shows on pointer enter and focus; Escape dismisses. `aria-describedby` is added while open. Id uses an incrementing counter. Also uses `JP_TOOLTIP_PLACEMENTS` and `JpTooltipPlacement` (defined in `primitive-types.ts`, maturity follows this row).                                                                                      |
| `JpCombobox`         | `combobox.spec.ts`         | `combobox.stories.ts`         | List popup uses `positionOverlay`. Filtering is local; the app owns async loading. `open`, `query`, and `activeIndex` are not inputs. Placeholder, loading, and empty strings are inputs. Also exports `JpComboboxOption`.                                                                                                                                              |
| `JpChip`             | `chip.spec.ts`             | `chip.stories.ts`             | Removable filter. The remove name is `JP_MESSAGES.chip.remove`. Also exports `JP_CHIP_SIZES` and `JpChipSize`. Documented in [PRIMITIVES.md](../PRIMITIVES.md#jp-chip). Showcase filters still use toolbar buttons; consumer inspection and promotion remain open.                                                                                                      |
| `JpTeachingCallout`  | `teaching-callout.spec.ts` | `teaching-callout.stories.ts` | Missing, offscreen and unavailable targets use `JpDialog`. Manual screen-reader inspection remains open. [API guide](../WORKFLOW_COMPONENTS.md#onboarding).                                                                                                                                                                                                             |
| `JpOnboardingTour`   | `onboarding-tour.spec.ts`  | `onboarding-tour.stories.ts`  | On-page steps. The application owns activation and persistence. Manual screen-reader inspection remains open. [API guide](../WORKFLOW_COMPONENTS.md#onboarding).                                                                                                                                                                                                        |

---

## Deprecated

| Export | Spec                                                         | Story | Removal                                                                                                    |
| ------ | ------------------------------------------------------------ | ----- | ---------------------------------------------------------------------------------------------------------- |
| `Ui`   | `libs/ui/src/lib/ui/ui.spec.ts` (creates the component only) | none  | Stays exported. Selector `lib-ui`. Removal version unassigned. See [COMPATIBILITY.md](./COMPATIBILITY.md). |

`libs/ui/src/index.ts` re-exports it with `@deprecated`. The replacement is the
layout and typography primitives.

---

## Stable supporting exports

Defined in `libs/ui/src/lib/primitives/shared/primitive-types.ts` and
`token-maps.ts`, both re-exported from `libs/ui/src/index.ts`. Specs:
`token-maps.spec.ts` plus the component specs that consume the unions. No
standalone stories; these are not visual components.

Constants and types:

- `JP_SPACE_TOKENS`, `JpSpaceToken`, `JP_RADIUS_TOKENS`, `JpRadiusToken`
- `JP_LAYOUT_TAGS`, `JpLayoutTag`, `JP_BOX_MAX_WIDTHS`, `JpBoxMaxWidth`
- `JP_ALIGN_ITEMS`, `JpAlignItems`, `JP_JUSTIFY_CONTENT`, `JpJustifyContent`
- `JP_GRID_COLUMNS`, `JpGridColumns`, `JP_GRID_MODES`, `JpGridMode`
- `JP_GRID_MIN_COLUMNS`, `JpGridMinColumn`, `JP_SURFACE_TONES`, `JpSurfaceTone`
- `JP_BORDER_TONES`, `JpBorderTone`, `JP_ELEVATION_TOKENS`, `JpElevationToken`
- `JP_TEXT_TAGS`, `JpTextTag`, `JP_TEXT_SIZES`, `JpTextSize`
- `JP_TEXT_TONES`, `JpTextTone`, `JP_FONT_WEIGHTS`, `JpFontWeight`
- `JP_HEADING_TAGS`, `JpHeadingTag`, `JP_CONTROL_SIZES`, `JpControlSize`
- `JP_BUTTON_VARIANTS`, `JpButtonVariant`, `JP_BUTTON_TYPES`, `JpButtonType`
- `JP_INPUT_TYPES`, `JpInputType`, `JP_BADGE_TONES`, `JpBadgeTone`
- `JP_BADGE_SIZES`, `JpBadgeSize`, `JP_TABLE_ALIGNS`, `JpTableAlign`
- `JpTableCellValue`, `JpTableColumn`, `JP_TOAST_TONES`, `JpToastTone`
- `JpToastOptions`, `JpToastItem`, `JP_ASSISTANT_MESSAGE_ROLES`, `JpAssistantMessageRole`
- `JpAssistantContext`, `JpAssistantMessageItem`, `JpAssistantOpenOptions`, `JpAssistantAddMessageOptions`

`JP_TOOLTIP_PLACEMENTS` and `JpTooltipPlacement` are the exception: `preview`,
with `JpTooltip`.

Token-map functions (`token-maps.spec.ts`): `createStringUnionTransform`,
`createOptionalStringUnionTransform`, `createNumberUnionTransform`,
`spaceTokenToCssVar`, `radiusTokenToCssVar`, `maxWidthToCssVar`,
`alignItemsToCssValue`, `justifyContentToCssValue`, `surfaceToneToCssVar`,
`borderToneToCssValue`, `elevationToCssVar`, `textToneToCssVar`,
`textSizeToCssVar`, `headingLevelToCssVar`, `fontWeightToCssVar`,
`gridMinColumnToCssVar`, `controlSizeToCssVar`.

---

## Token package

Source catalog: `libs/tokens/README.md`. Consumer entry map:
`libs/tokens/package.distribution.json`. Specs: `libs/tokens/src/lib/tokens.spec.ts`
and `libs/tokens/src/lib/token-build-script.spec.ts`.

| Entry                  | Maturity | What consumers get                                                                                                                                                                                                                                                                                                                                                        | Limitation                                                                      |
| ---------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `.`                    | stable   | `JP_ACCENT_ATTRIBUTE`, `JP_DENSITY_ATTRIBUTE`, `JP_THEME_ATTRIBUTE`, `JP_ACCENT_FAMILIES`, `JpAccentFamily`, `JP_DENSITY_MODES`, `JpDensityMode`, `JP_THEME_MODES`, `JpThemeMode`, `JP_DEFAULT_ACCENT`, `JP_DEFAULT_DENSITY`, `JP_DEFAULT_THEME`, `JP_GENERATED_TOKEN_FILES`, `getAccentSelector`, `getDensitySelector`, `isAccentFamily`, `isDensityMode`, `isThemeMode` | Helpers do not touch the DOM and do not inject CSS.                             |
| `./tokens.css`         | stable   | Semantic variables for both themes, all three accents and both densities                                                                                                                                                                                                                                                                                                  | `data-jp-theme` applies to `<html>`.                                            |
| `./tokens.compact.css` | stable   | Compact overrides alone                                                                                                                                                                                                                                                                                                                                                   | Does not replace `tokens.css`.                                                  |
| `./tokens.json`        | stable   | Resolved token document, including primitive palettes and semantic aliases                                                                                                                                                                                                                                                                                                | Renaming a JSON key is a break. UI code must keep using semantic CSS variables. |

Semantic groups in the token README (shell, button, field, selection, badge,
table, overlay, tooltip, toast, assistant, typography, z-index) are part of the
`stable` CSS entry. Empty state has no dedicated color tokens; it reuses surface
and foreground tokens.

Theme modes are `dark` (default) and `light`.
Accent families are `gold` (default), `neon` and `cobalt`.
Density modes are `default` and `compact`.

---

## Not public

These exist in the repo and are not exports of `libs/ui/src/index.ts`:

- `registerOverlay`, `claimOverlayEvent`, `positionOverlay`
- Composition stories (`controls-form`, `data-display`, `feedback-overlays`,
  `layout-dashboard`, `app-shell-dashboard`, `assistant-system`)
- Showcase pages under `apps/showcase`

---

## Open follow-ups

Recorded October 4, 2026. Ratings change only after the individual acceptance
and maturity inspection; new documentation or passing CI alone does not promote an API.

- `JpPagination`, `JpTableToolbar`, and `JpAssistantMessage` use
  `JP_MESSAGES` and are stable. `JpAppShell` copy uses the same token and
  stays preview because the mobile query is the literal `(max-width: 48rem)`
  in parallel with the semantic token. Sidebar IDs are unique per instance.
- `JpChip` is documented in [PRIMITIVES.md](../PRIMITIVES.md#jp-chip).
  Consumer inspection and individual maturity approval remain open; documentation
  alone does not promote it. Showcase filters still use toolbar buttons.
- Examine dialog, popover, dropdown, tooltip and combobox for promotion against
  [browser support](../localization/SUPPORT.md#native-dialog-and-popover).
  Automated browser evidence exists; full fallback clipping/inert parity and
  manual assistive-technology inspection are still unclaimed.
- Assign a `Ui` removal version only after `CHANGELOG.md` starts the window in
  [COMPATIBILITY.md](./COMPATIBILITY.md).
- Manual assistive-technology inspection is still open for the whole library.
  It is not a per-component maturity downgrade while
  [ACCEPTANCE.md](./ACCEPTANCE.md) keeps that inspection off the merge gate.
- Visual baselines cover six component/recipe groups, not every state. See
  [QUALITY.md](../QUALITY.md).
- See [Support](../localization/SUPPORT.md#ssr-and-hydration) for server rendering and hydration requirements.

## Component expansion preview inventory

The October 4 expansion adds 25 rendered components and three supporting
classes, all `preview`, owned by JP maintainers. API details and limits live in
[COMPONENT_EXPANSION.md](../COMPONENT_EXPANSION.md). Unit/Storybook/browser/package
checks are part of this change; manual assistive-technology inspection is pending.

Components:

- `JpIcon`, `JpLink`, `JpDivider`, `JpDisclosure`
- `JpAccordion`, `JpAvatar`, `JpAvatarGroup`, `JpStatusDot`
- `JpSpinner`, `JpMeter`, `JpKeyboardHint`, `JpDescriptionList`
- `JpCard`, `JpPageHeader`, `JpList`, `JpFormField`
- `JpFormSection`, `JpErrorSummary`, `JpBanner`, `JpDrawer`
- `JpCheckboxGroup`, `JpSegmentedControl`, `JpMultiSelect`, `JpSearchField`
- `JpPasswordField`

Supporting directives: `JpFieldControl`, `JpListItemTemplate`, and `JpVisuallyHidden`.
Their story/spec coverage comes from the field, list, and spinner hosts.
Supporting types/constants share preview status: `JpIconName`, `JP_ICON_PATHS`,
`JpAvatarPerson`, `JpDescriptionItem`, `JpListItem`, `JpFieldError`, and `JpChoiceOption`.
Existing `JpInput` search/password helpers and `JpDialog` edge placements are new
preview extensions; their established default contracts remain as documented.

The second batch adds nine more preview components: `JpChecklist`, `JpStepper`,
`JpNumberStepper`, `JpSlider`, `JpRangeSlider`, `JpTimeline`, `JpOverflowChip`,
`JpCopyButton`, and `JpCodeBlock`, plus supporting directive `JpInlineCode`.
Supporting types `JpChecklistItem`, `JpStep`, `JpRangeValue`, `JpTimelineEvent`,
and `JpOverflowItem` share preview status. JP maintainers own these APIs.
Native range handles use separate tracks; exact number entry is given.
Clipboard permission behavior, physical touch, and manual assistive-technology
inspection remain open. The [API guide](../COMPONENT_EXPANSION.md#product-tools-second-batch)
records all contracts and limits.

The [rating controls](../COMPONENT_EXPANSION.md#ratings) are preview APIs.
Manual screen-reader, Windows contrast theme, and product inspection remain open.

| Export            | Spec                     | Story                       | Why preview                                                                                  |
| ----------------- | ------------------------ | --------------------------- | -------------------------------------------------------------------------------------------- |
| `JpRating`        | `rating.spec.ts`         | `rating.stories.ts`         | Native radio form control. Manual keyboard and assistive-technology inspection remains open. |
| `JpRatingDisplay` | `rating-display.spec.ts` | `rating-display.stories.ts` | Fractional display. Manual screen-reader and contrast inspection remains open.               |

## Everyday workflows preview inventory

These workflow classes are preview APIs owned by JP maintainers:

- `JpCommandPalette`, `JpContextMenu`, `JpDatePicker`, `JpDateRangePicker`
- `JpTimePicker`, `JpFileUpload`, `JpNotificationList`, `JpButtonGroup`
- `JpToggleButton`, `JpSplitButton`, `JpInlineEdit`, `JpSkipLink`
- `JpLiveAnnouncer` and the `JpAnnouncer` service
- `JpToolbar` and its `JpToolbarAction` type
- `JpColorPicker`
- `JpVerificationCodeInput`

`JpColorPreset` and `JpColorPickerLabels` share the picker maturity.
The picker supports opaque sRGB hex and needs manual assistive-technology and touch inspection.

See the [API guide](../WORKFLOW_COMPONENTS.md) and
[test evidence](../qa/VERIFICATION.md). These ratings do not approve a release
or a change to stable APIs.

Physical code autofill and manual assistive-technology inspection remain open
for `JpVerificationCodeInput`. See [verification code entry](../WORKFLOW_COMPONENTS.md#verification-code-entry).

## Advanced layout and data preview inventory

`JpSplitPane`, `JpMedia`, `JpTableRowDetail`, the table-preference helpers/types,
and optional table visibility, resizing, pinning and expansion are preview,
owned by JP maintainers. Existing table defaults keep their established
contract. See [API contracts](../ADVANCED_LAYOUT_COMPONENTS.md) and
[verification limits](../qa/VERIFICATION.md). Manual inspection and promotion
remain open.

## Larger feature preview inventory

`JpTreeView`, `JpTreeTable`, `JpSchedulingCalendar`, `JpReorder`, `JpCarousel`,
`JpChart`, `JpDoughnutChart`, `JpScatterChart`, and `JpVirtualTable`, plus supporting `JpReorderContent` and
`JpCarouselSlide`, are preview APIs owned by JP maintainers. Their exported
interfaces and helpers share preview status.

Contracts: [hierarchy](../HIERARCHY_COMPONENTS.md),
[scheduling](../SCHEDULING_CALENDAR.md), [interactions](../INTERACTION_COMPONENTS.md),
and [charts/virtual tables](../DATA_PERFORMANCE_COMPONENTS.md).
[Verification](../qa/VERIFICATION.md) distinguishes automated evidence from
manual assistive-technology, forced-colors, consumer inspection and release work.

## Formatted number preview inventory

See the [formatted number field API](../COMPONENT_EXPANSION.md#formatted-number-field).

| Export                   | Spec                             | Story                               | Why preview                                                                                                                 |
| ------------------------ | -------------------------------- | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `JpFormattedNumberField` | `formatted-number-field.spec.ts` | `formatted-number-field.stories.ts` | JP maintainers need feedback from a consuming application and manual checks with assistive technology and mobile keyboards. |

`JpFormattedNumberFormat` shares the maturity of `JpFormattedNumberField`.

## Testing entry point

Import these harnesses from `@jp-design-system/ui/testing`.
The primary summary counts classes from `@jp-design-system/ui`.
Review the harnesses in a consumer test suite before promotion.

| Harness                          | Maturity | Purpose                                        |
| -------------------------------- | -------- | ---------------------------------------------- |
| `JpButtonHarness`                | preview  | Use a text button.                             |
| `JpIconButtonHarness`            | preview  | Use an icon button.                            |
| `JpInputHarness`                 | preview  | Edit a text field.                             |
| `JpTextareaHarness`              | preview  | Edit multiline text.                           |
| `JpSelectHarness`                | preview  | Choose an option.                              |
| `JpCheckboxHarness`              | preview  | Check or clear a checkbox.                     |
| `JpSwitchHarness`                | preview  | Change a switch state.                         |
| `JpRadioGroupHarness`            | preview  | Choose a radio option.                         |
| `JpComboboxHarness`              | preview  | Type a query and choose an option.             |
| `JpDialogHarness`                | preview  | Inspect or dismiss a dialog.                   |
| `JpDropdownMenuHarness`          | preview  | Open a menu and select an action.              |
| `JpTableHarness`                 | preview  | Read headers and rows. Sort a column.          |
| `JpTabsHarness`                  | preview  | Choose a tab.                                  |
| `JpDatePickerHarness`            | preview  | Select a date.                                 |
| `JpDateRangePickerHarness`       | preview  | Select a date range.                           |
| `JpToolbarHarness`               | preview  | Use an action in the toolbar or its More menu. |
| `JpFormattedNumberFieldHarness`  | preview  | Edit the localized text of a number field.     |
| `JpColorPickerHarness`           | preview  | Edit a color and apply or cancel the change.   |
| `JpVerificationCodeInputHarness` | preview  | Enter a code and read its text.                |
| `JpRatingHarness`                | preview  | Choose or clear a rating.                      |
| `JpRatingDisplayHarness`         | preview  | Inspect the displayed rating.                  |
| `JpTeachingCalloutHarness`       | preview  | Inspect or dismiss a callout.                  |
| `JpOnboardingTourHarness`        | preview  | Navigate an active on-page tour.               |
| `JpChartHarness`                 | preview  | Open and read the accessible chart data table. |

See the [testing guide](../consumers/TESTING.md) and the [package fixture](../../tools/fixtures/consumer/harnesses.ts).

## Inventory check

Run `npm exec -- nx run packages:check-readiness` after a public API or maturity change.
Read `dist/qa/api-readiness.json` for each class's evidence files and recorded preview gap.
CI uploads the report as `api-readiness`.
The check finds missing entries, missing evidence files, count drift and components without `OnPush`.
It does not approve promotion or prove complete behavior.
See the October 8 [readiness inspection](../qa/READINESS.md#api-inspection).
