# Changelog

All notable changes to this repository will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

- Add preview rating input and fractional rating display components.

- Add an opt-in light theme for all accents and densities. Add theme controls to Storybook and Showcase.
- Add a preview toolbar with keyboard navigation and a menu for actions that exceed the available width.
- Add the preview formatted number field with localized decimal, currency, and percent entry. Preserve exact values in Angular forms and native form data.
- Update Storybook, Nx and Angular CLI to correct development dependency vulnerabilities.
- Apply a scoped Vite patch. Reject development dependency advisories in the required CI audit.
- Add 30 original `JpIcon` glyphs and a Storybook catalog. Mirror start and end glyphs in right-to-left layouts.
- Add Angular server rendering and hydration checks for the installed UI and token packages.
- Add the preview `JpColorPicker` form control with named presets, hex input, and hue, saturation and lightness sliders.
- Add preview `JpVerificationCodeInput` for numeric codes with Angular forms, native autocomplete and formatted paste.
- Add `JpTeachingCallout` and `JpOnboardingTour`. Use a modal dialog when a step target is unavailable.
- Add stacked bars, doughnut charts and scatter charts. Include native data tables and keep Chart.js loading in the browser.
- Add optional Angular CDK harnesses through the preview `@jp-design-system/ui/testing` entry point.

## [0.1.0-rc.1] - 2026-10-25

- Prepare paired `0.1.0-rc.1` package versions. Add local archives, integrity manifests and CI downloads.
- Extend picker checks for enlarged text, forced colors and touch emulation. Preserve WebKit touch activation and installed-package picker behavior.
- Keep focused dates visible in enlarged calendars. Preserve popup scroll positions during scrolling and repositioning.
- Update Nx CI monitoring tools. Add OpenCode configuration and workspace skills.

- Correct 34 component audit findings. See [Component audit fixes](COMPONENT_AUDIT_FIXES.md).
- Keep hidden mobile navigation outside keyboard focus. Preserve assistant reading position and message following.
- Bound picker navigation and popup lists. Preserve chip reflow and show time limits, refresh feedback and singular appointment counts.
- Align split-pane rendering with pointer movement. Normalize table widths and page scroll positions. Show labels for collapsed navigation and table overflow.
- Correct selection marks and loading indicators in forced colors. Preserve checkbox row geometry and upload outcome announcements.

- Use verified 2026 ALCS Game 6 records in Storybook and Showcase. Add full Rays batting and pitching tables.
- Use consistent Game 6 copy and charts. Add five original cartoon illustrations with visible labels and a generation record.
- Connect File Upload example actions to the displayed queue. Keep named loading and error examples stable.
- Apply the Card layout to club settings. Track submitted values so later edits do not show saved feedback.
- Align button combinations, context actions and inline alerts with the approved typography. Use working actions and baseball copy in assistant examples.
- Add basic JavaScript, TypeScript and JSON syntax colors to Code Block. Preserve escaped source and a bounded plain-text fallback.
- Add an avatar overflow list and collapsed breadcrumbs with keyboard access. Use local illustrations with an initials fallback.

- Apply the approved Card direction to 20 components and two compositions. Align title sizes, descriptions, selection states and actions.
- Add a narrow stepper layout. Keep selected and focused tabs visible after selection and container resize, including RTL layouts.
- Correct narrow code-block headers and virtual-table selection spacing. Add narrow-layout and state examples.
- Use working copy and notification actions. Keep assistant responses consistent with the baseball examples.

- Apply the approved Card direction to form and roster examples. Add local save feedback and an availability filter.
- Add optional `JpTable.framed` for tables inside panels. Keep its default frame and native table semantics.

- Supply Inter and its license through the token package. Load the font in Storybook and Showcase.
- Simplify form and roster examples. Add optional `jpAppShellBrand` projection and table `captionHidden` input.
- Use readable event rows when overlapping calendar lanes become too narrow.
- Refine Card hierarchy and footer spacing. Add a baseball reference for focused visual review before further styling.

- Increase control, icon and text sizes. Separate card, raised-panel and overlay surfaces.
- Align table headers and cells. Use one calendar time gutter with equal day columns and preserved clock-change ordering.
- Refine field groups, selection controls, assistant composition, menu rows, feedback and notification layout.
- Add optional `jp-heading` visual `size` without changing its semantic `as` level.
- Use themed actions in composed examples. Keep open, failed, streaming and mobile stories in their named states.

- Use consistent fictional baseball copy in Storybook and Showcase. Update player names, game statistics, forms, schedules and messages.

- Use charcoal surfaces, smaller corners and low shadows across components.
- Add the `gold` accent as the default. Keep explicit `neon` and `cobalt` accents available.
- Remove the selected navigation line. Use a background change for selection.
- Update the Overview dashboard examples. Add optional chart controls inside the native data disclosure. Keep chart animation disabled.

- Update the locked Handlebars development dependency to 4.7.10. Record current audit results and remaining unpatched development-tool findings.

- Add Firefox functional and accessibility CI, native overlay fallback tests, and installed tarball runtime checks across three browser engines.
- Fix hidden fallback overlays when `showPopover()` is unavailable.
- Give app shell instances separate sidebar IDs. Update control relationships and regression tests.
- Check all public class maturity and evidence records. Add direct visually hidden directive coverage.
- Record actual Chrome 200%/400% zoom inspection and explicit maintainer completion instructions. Keep API maturity and release versions unchanged.

- Automate larger-feature 320/640 CSS-pixel reflow, Chromium forced-colors
  interactions and repeated native disclosure grouping. Document remaining
  screen-reader, Windows, product-feedback and maturity/release inspections.
- Add release-preparation safety tests for parsing, paired metadata, changelog updates, dry-run immutability and write rollback.
  Run them in CI and the release dry-run workflow.

- Add preview tree view, native hierarchical table, timezone-aware scheduling calendar, accessible reordering and optional carousel.
  Add Chart.js bar/line integration and a fixed-height virtual table with a native paginated alternative. Include four lazy consumer screens,
  localized contracts, semantic chart tokens and unit/Storybook/browser/package verification.

- Add preview split panes and image frames with a failure fallback.
  Add table column visibility, validated saved preferences, sticky regions, expandable details and pointer/exact column resizing. Include a lazy Showcase workspace, localized copy, public APIs,
  Storybook, package-consumer and browser/visual coverage.
- Lazy-load the existing Showcase data page to keep the initial bundle within budget.

- Add thirteen components for commands, context menus, native dates/times, file queues, notifications, button combinations, inline editing and skip links.
  Keep these components at preview maturity. Add an announcer service.
- Add lazy Showcase workflows, public exports, localization, native/form/async contracts, Storybook, browser/accessibility/visual checks and isolated consumer compilation.
- Keep concurrent Storybook preview/test output isolation and runtime guards.

- Added preview checklist, stepper, slider/range, number stepper, timeline,
  overflow chip, code/inline-code, and clipboard action APIs, with a validated
  Showcase wizard and Storybook examples.
- Isolated Storybook development bundles per server port and added compiler/runtime
  checks to prevent concurrent live tests from causing continuous preview reloads.

### Added

- Preview components for icons/native links, disclosure/accordion, identity, spinner/meter and structured content.
  Preview form wrappers/groups, multi-select, search/password fields, validation summary, page banner and general drawers.
- Lazy-loaded Showcase component expansion with Chromium/WebKit interaction and
  accessibility regressions, Storybook examples, and extended package-consumer checks

- Product recipes for validated forms, async save/retry, controlled search/sort/pagination, bulk selection, destructive recovery, and assistant response recovery
- Skeleton, progress, inline alert, radio group, combobox, tabs/panels, breadcrumbs, table toolbar, and one-based pagination
- Loading buttons, checkbox indeterminate state, native field attributes, controlled table sort/selection, and stale-safe assistant request lifecycle
- Angular Package Format UI package, typed ESM/CSS/JSON tokens, and isolated tarball consumer smoke check
- Chromium/WebKit functional and axe regressions, examined macOS visual baselines, and CI consumer/visual/runtime-audit jobs

- Layout and typography primitives (`jp-box`, `jp-stack`, `jp-inline`, `jp-grid`, `jp-surface`, `jp-text`, `jp-heading`)
- Showcase `/layout-dashboard` route and Playwright e2e gate
- UI Storybook primitive and composition coverage
- Manual changelog and root `RELEASE.md` release process documentation
- App shell semantic tokens (sidebar widths, nav colors, shell motion, z-index)
- `jp-app-shell` primitive with sidebar collapse, mobile drawer, and Storybook coverage
- `jp-app-shell-nav-item` with active/hover/focus states
- Showcase `/app-shell` route and Playwright shell e2e gate
- Storybook `Compositions/App Shell Dashboard` composition
- Control tokens (button, field, selection) and control size mappings
- Control primitives: `jp-button`, `jp-icon-button`, `jp-input`, `jp-textarea`, `jp-select`, `jp-checkbox`, `jp-switch`
- Showcase `/controls` form composition inside `jp-app-shell` + Playwright e2e
- Storybook `Compositions/Controls Form` with accent/density toolbars
- Data-display tokens (badge tones, table surfaces)
- Data-display primitives: `jp-badge`, `jp-empty-state`, `jp-table` (with optional `jpTableCell` templates)
- Showcase `/data` dashboard data page inside `jp-app-shell` + Playwright e2e
- Storybook `Compositions/Data Display` with accent/density toolbars
- Overlay/feedback tokens (tooltip, toast, overlay panel, z-index stack)
- Feedback primitives: `jpFocusTrap`, `jp-tooltip`, `jp-toast` (+ service/outlet), `jp-dialog`, `jp-popover`, `jp-dropdown-menu`
- Showcase `/overlays` interaction page inside `jp-app-shell` + Playwright e2e
- Storybook `Compositions/Feedback Overlays` with accent/density toolbars
- Assistant tokens (panel chrome, message role tones, context chip, z-index)
- Assistant primitives: `JpAssistantService`, `jpAssistantTrigger`, `jp-assistant-message`, `jp-assistant-panel`
- Showcase `/assistant` assistant page inside `jp-app-shell` + Playwright e2e
- Storybook `Compositions/Assistant System` with accent/density toolbars

### Security

- Select Zod 4.6.6 through a scoped Angular CLI override. Clear the runtime dependency audit finding.

- Patched compatible build-tool dependencies, constrained Nx overrides to audited leaf packages, rejected prototype-related token keys, and limited reference lookup to own properties
- Validated patched UUID and Storybook middleware major overrides through live development-server interaction/accessibility checks; added the live suite to CI. Only the unpatched braces development advisory remains.
- Restricted workflow token permissions, pinned official actions, and added runtime audit gating; documented remaining development-tool advisories in `docs/SECURITY_REVIEW.md`

### Changed

- Apply ASD-STE100 Issue 9 writing rules to maintained product documentation.
  Add a technical glossary, contributor rules and automated clarity checks.
  Keep API names and code examples exact.

- Angular 22.2.1, Nx 23.2.1, TypeScript 6.0.3, Storybook 10.6.1, and project Node 24.21.0; built UI peers require Angular ^22.2.1
- Dialogs and anchored overlays use native top-layer behavior with viewport positioning, nested dismissal, and focus restoration
- Consolidated documentation around current API guides, one remaining task list and one verification record; removed completed implementation plans and stale component decisions. Updated maturity counts, support/localization, content standards, quality/release commands and manual inspection guidance while retaining the Storybook reload prevention notes

- Showcase routes renamed to feature paths (`/assistant`, `/overlays`, `/data`, `/controls`, `/app-shell`, `/layout-dashboard`); page titles and nav no longer reference delivery milestones
- Renamed `playground` app to `showcase` for integration testing
- Prepare the first dated release section for `0.1.0-rc.1`. Release approval and publication remain separate steps.
- Jest coverage gates enabled for all unit-test projects; `ui` and `showcase` require ≥90% statements/branches/functions/lines
- Showcase root redirect now points to `/assistant`
- Storybook preview: story-owned sunken page (`.jp-storybook-page`) with an independent Canvas-only Dark/Light stage toolbar; Docs keeps a fixed dark stage
- Showcase pages reactively read `data-jp-accent` / `data-jp-density` for live theme readouts

### Component expansion corrections

- Restore native label association for static input IDs and defer focus recovery
  until rendered content is available.
- Keep banner, error-summary, and disabled-chip text readable; correct cobalt
  primary-button text contrast on normal and hover surfaces.
