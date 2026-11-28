# tokens

Token source and generated artifacts for the design-token system.

## Source of truth

Token JSON lives under `libs/tokens/src/tokens`:

- `primitives/*`: neutral, accent, typography, spacing, radius, elevation, motion
- `semantic/*`: semantic aliases, light overrides and accent families
- `modes/*`: density overrides (`default`, `compact`)

## Typography tokens

Body scale (used by `jp-text`):

| Semantic token | CSS variable             | Size      |
| -------------- | ------------------------ | --------- |
| `caption`      | `--jp-font-size-caption` | 0.8125rem |
| `body`         | `--jp-font-size-body`    | 1rem      |
| `body-lg`      | `--jp-font-size-body-lg` | 1.125rem  |

General-purpose scale (not tied to a primitive):

| Semantic token | CSS variable             | Size    |
| -------------- | ------------------------ | ------- |
| `title`        | `--jp-font-size-title`   | 1.25rem |
| `display`      | `--jp-font-size-display` | 2rem    |

Heading level scale (used by `jp-heading` — one token per `h1`–`h6` level):

| Semantic token | CSS variable                | Size      |
| -------------- | --------------------------- | --------- |
| `heading-h1`   | `--jp-font-size-heading-h1` | 2rem      |
| `heading-h2`   | `--jp-font-size-heading-h2` | 1.5rem    |
| `heading-h3`   | `--jp-font-size-heading-h3` | 1.25rem   |
| `heading-h4`   | `--jp-font-size-heading-h4` | 1rem      |
| `heading-h5`   | `--jp-font-size-heading-h5` | 0.875rem  |
| `heading-h6`   | `--jp-font-size-heading-h6` | 0.8125rem |

Heading levels use sizes 32px, 24px, 20px, 16px, 14px and 13px. See
[docs/PRIMITIVES.md](../../docs/PRIMITIVES.md) for how `jp-heading` uses these.

Dense interface text uses `--jp-font-size-body-sm` at 0.875rem.
This token is available in CSS; it is not a `jp-text` size input.

## Motion tokens

| CSS variable                     | Duration | Purpose                          |
| -------------------------------- | -------- | -------------------------------- |
| `--jp-motion-duration-fast`      | 90ms     | Hover colors and switch movement |
| `--jp-motion-duration-normal`    | 160ms    | Drawer entry                     |
| `--jp-motion-duration-shell`     | 160ms    | Shell and assistant transitions  |
| `--jp-motion-duration-slow`      | 240ms    | Optional longer transitions      |
| `--jp-motion-duration-indicator` | 960ms    | Repeating loading indicators     |

`--jp-motion-transition-base` changes only background color, border color and text color.
Pressed states and keyboard focus outlines appear immediately.
The standard and emphasized easing curves do not overshoot.
Components remove transitions and indicator animation when the user requests reduced motion.
See the [visual style rules](../../docs/content/VISUAL_STYLE.md#motion).

## App shell tokens

| Semantic token                 | CSS variable                                | Purpose                        |
| ------------------------------ | ------------------------------------------- | ------------------------------ |
| `sidebar.expanded`             | `--jp-size-sidebar-expanded`                | Expanded sidebar width         |
| `sidebar.collapsed`            | `--jp-size-sidebar-collapsed`               | Collapsed icon rail width      |
| `shell.mobile-max`             | `--jp-layout-shell-mobile-max`              | Mobile layout breakpoint       |
| `shell.sidebar-bg`             | `--jp-color-shell-sidebar-bg`               | Sidebar background             |
| `shell.border`                 | `--jp-color-shell-border`                   | Shell chrome borders           |
| `nav-item.text`                | `--jp-color-nav-item-text`                  | Default nav label              |
| `nav-item.text-active`         | `--jp-color-nav-item-text-active`           | Active nav label               |
| `nav-item.indicator`           | `--jp-color-nav-item-indicator`             | Active accent signal           |
| `transition.shell`             | `--jp-motion-transition-shell`              | Sidebar width/transform motion |
| `shell.scrim` / `shell.drawer` | `--jp-z-shell-scrim`, `--jp-z-shell-drawer` | Mobile drawer stacking         |

## Control tokens

Button:

| Semantic token                | CSS variable                             |
| ----------------------------- | ---------------------------------------- |
| `button.primary-bg`           | `--jp-color-button-primary-bg`           |
| `button.primary-bg-hover`     | `--jp-color-button-primary-bg-hover`     |
| `button.primary-fg`           | `--jp-color-button-primary-fg`           |
| `button.secondary-bg`         | `--jp-color-button-secondary-bg`         |
| `button.secondary-bg-hover`   | `--jp-color-button-secondary-bg-hover`   |
| `button.secondary-fg`         | `--jp-color-button-secondary-fg`         |
| `button.secondary-border`     | `--jp-color-button-secondary-border`     |
| `button.ghost-fg`             | `--jp-color-button-ghost-fg`             |
| `button.ghost-fg-hover`       | `--jp-color-button-ghost-fg-hover`       |
| `button.ghost-bg-hover`       | `--jp-color-button-ghost-bg-hover`       |
| `button.destructive-bg`       | `--jp-color-button-destructive-bg`       |
| `button.destructive-bg-hover` | `--jp-color-button-destructive-bg-hover` |
| `button.destructive-fg`       | `--jp-color-button-destructive-fg`       |

Field:

| Semantic token         | CSS variable                      |
| ---------------------- | --------------------------------- |
| `field.bg`             | `--jp-color-field-bg`             |
| `field.border`         | `--jp-color-field-border`         |
| `field.border-hover`   | `--jp-color-field-border-hover`   |
| `field.border-invalid` | `--jp-color-field-border-invalid` |
| `field.fg`             | `--jp-color-field-fg`             |
| `field.placeholder`    | `--jp-color-field-placeholder`    |
| `field.label`          | `--jp-color-field-label`          |
| `field.error`          | `--jp-color-field-error`          |

Selection (checkbox / switch):

| Semantic token                  | CSS variable                               |
| ------------------------------- | ------------------------------------------ |
| `selection.track`               | `--jp-color-selection-track`               |
| `selection.track-checked`       | `--jp-color-selection-track-checked`       |
| `selection.thumb`               | `--jp-color-selection-thumb`               |
| `selection.checkbox-bg`         | `--jp-color-selection-checkbox-bg`         |
| `selection.checkbox-bg-checked` | `--jp-color-selection-checkbox-bg-checked` |
| `selection.checkbox-fg`         | `--jp-color-selection-checkbox-fg`         |
| `selection.checkbox-border`     | `--jp-color-selection-checkbox-border`     |

Control heights (`sm` / `md` / `lg`) map to `--jp-size-control-*` and tighten under
`data-jp-density="compact"`.
Default heights are 32px, 40px and 48px. Compact heights are 28px, 32px and 40px.
Icons use 16px, 20px and 24px in both densities.

Selection boxes use `--jp-size-selection-control` at 20px.
Marks use `--jp-size-selection-mark` at 16px.
Avatars use `--jp-size-avatar-sm`, `--jp-size-avatar-md` and `--jp-size-avatar-lg` at 32px, 40px and 48px.

## Data display tokens

Badge:

| Semantic token     | CSS variable                  |
| ------------------ | ----------------------------- |
| `badge.neutral-bg` | `--jp-color-badge-neutral-bg` |
| `badge.neutral-fg` | `--jp-color-badge-neutral-fg` |
| `badge.accent-bg`  | `--jp-color-badge-accent-bg`  |
| `badge.accent-fg`  | `--jp-color-badge-accent-fg`  |
| `badge.success-bg` | `--jp-color-badge-success-bg` |
| `badge.success-fg` | `--jp-color-badge-success-fg` |
| `badge.warning-bg` | `--jp-color-badge-warning-bg` |
| `badge.warning-fg` | `--jp-color-badge-warning-fg` |
| `badge.error-bg`   | `--jp-color-badge-error-bg`   |
| `badge.error-fg`   | `--jp-color-badge-error-fg`   |
| `badge.info-bg`    | `--jp-color-badge-info-bg`    |
| `badge.info-fg`    | `--jp-color-badge-info-fg`    |

Table:

| Semantic token         | CSS variable                      |
| ---------------------- | --------------------------------- |
| `table.header-bg`      | `--jp-color-table-header-bg`      |
| `table.header-fg`      | `--jp-color-table-header-fg`      |
| `table.row-bg`         | `--jp-color-table-row-bg`         |
| `table.row-bg-hover`   | `--jp-color-table-row-bg-hover`   |
| `table.row-bg-striped` | `--jp-color-table-row-bg-striped` |
| `table.row-border`     | `--jp-color-table-row-border`     |
| `table.cell-fg`        | `--jp-color-table-cell-fg`        |
| `table.caption-fg`     | `--jp-color-table-caption-fg`     |

Empty state reuses surface/foreground tokens; no dedicated empty-state color
tokens in v1.

## Feedback & overlay tokens

Overlay panel / scrim:

| Semantic token         | CSS variable                      |
| ---------------------- | --------------------------------- |
| `overlay.scrim`        | `--jp-color-overlay-scrim`        |
| `overlay.panel-bg`     | `--jp-color-overlay-panel-bg`     |
| `overlay.panel-border` | `--jp-color-overlay-panel-border` |
| `overlay.panel-fg`     | `--jp-color-overlay-panel-fg`     |

Tooltip:

| Semantic token   | CSS variable                |
| ---------------- | --------------------------- |
| `tooltip.bg`     | `--jp-color-tooltip-bg`     |
| `tooltip.fg`     | `--jp-color-tooltip-fg`     |
| `tooltip.border` | `--jp-color-tooltip-border` |

Toast:

| Semantic token         | CSS variable                      |
| ---------------------- | --------------------------------- |
| `toast.bg`             | `--jp-color-toast-bg`             |
| `toast.fg`             | `--jp-color-toast-fg`             |
| `toast.border`         | `--jp-color-toast-border`         |
| `toast.neutral-accent` | `--jp-color-toast-neutral-accent` |
| `toast.success-accent` | `--jp-color-toast-success-accent` |
| `toast.warning-accent` | `--jp-color-toast-warning-accent` |
| `toast.error-accent`   | `--jp-color-toast-error-accent`   |
| `toast.info-accent`    | `--jp-color-toast-info-accent`    |

Overlay z-index stack:

| Semantic token         | CSS variable                  |
| ---------------------- | ----------------------------- |
| `overlay.popover`      | `--jp-z-overlay-popover`      |
| `overlay.dropdown`     | `--jp-z-overlay-dropdown`     |
| `overlay.tooltip`      | `--jp-z-overlay-tooltip`      |
| `overlay.dialog-scrim` | `--jp-z-overlay-dialog-scrim` |
| `overlay.dialog`       | `--jp-z-overlay-dialog`       |
| `overlay.toast`        | `--jp-z-overlay-toast`        |

## Assistant tokens

Assistant panel chrome and message tones:

| Semantic token             | CSS variable                          |
| -------------------------- | ------------------------------------- |
| `assistant.panel-bg`       | `--jp-color-assistant-panel-bg`       |
| `assistant.panel-border`   | `--jp-color-assistant-panel-border`   |
| `assistant.header-bg`      | `--jp-color-assistant-header-bg`      |
| `assistant.composer-bg`    | `--jp-color-assistant-composer-bg`    |
| `assistant.user-bg`        | `--jp-color-assistant-user-bg`        |
| `assistant.user-fg`        | `--jp-color-assistant-user-fg`        |
| `assistant.assistant-bg`   | `--jp-color-assistant-assistant-bg`   |
| `assistant.assistant-fg`   | `--jp-color-assistant-assistant-fg`   |
| `assistant.system-fg`      | `--jp-color-assistant-system-fg`      |
| `assistant.context-bg`     | `--jp-color-assistant-context-bg`     |
| `assistant.context-fg`     | `--jp-color-assistant-context-fg`     |
| `assistant.context-border` | `--jp-color-assistant-context-border` |
| `assistant.panel-width`    | `--jp-size-assistant-panel-width`     |
| `assistant.scrim`          | `--jp-z-assistant-scrim`              |
| `assistant.panel`          | `--jp-z-assistant-panel`              |

Assistant z-index sits above the shell drawer and below dialogs/toasts so
confirmations can still layer over the panel.

## Generated artifacts

`npm run tokens:build` writes:

- `libs/tokens/src/generated/tokens.css`
- `libs/tokens/src/generated/tokens.compact.css`
- `libs/tokens/src/generated/tokens.json`

`tokens.css` includes:

- `:root` variables
- `data-jp-theme="light"` palette on `<html>`
- `data-jp-accent="gold"` (default)
- `data-jp-accent="neon"`
- `data-jp-accent="cobalt"`
- compact overrides under `data-jp-density="compact"` (also emitted separately)

`tokens.compact.css` includes compact overrides under:

- `data-jp-density="compact"`

## Validation

- `npm run tokens:check` detects drift in generated artifacts.
- `npm run lint` includes:
  - no hardcoded colors outside `libs/tokens`
  - no direct primitive token usage in `apps/*` or `libs/ui/*`

## Usage

Within this workspace, import generated CSS where needed:

```scss
@import '../../../libs/tokens/src/generated/tokens.css';
@import '../../../libs/tokens/src/generated/tokens.compact.css';
```

Built-package consumers import `@jp-design-system/tokens/tokens.css` from their global stylesheet. That bundle includes compact density; `@jp-design-system/tokens/tokens.compact.css` is an optional standalone override export. Build/install instructions are in [DISTRIBUTION.md](../../docs/DISTRIBUTION.md).

Token JSON is validated before Style Dictionary runs: prototype-related keys are rejected, and custom reference lookup uses own properties only. `JP_TOKEN_SOURCE_ROOT` is a trusted developer configuration for local fixture/build inputs, not an upload API.

Set the theme on `<html>`.
Set the accent and density on `<html>` or an application container.

```html
<html data-jp-theme="light" data-jp-accent="cobalt" data-jp-density="compact"></html>
```

The default appearance uses dark, gold and default density.
Set `data-jp-theme="dark"` to use the dark palette and native dark color scheme.
Light palette overrides are under `semantic.theme.light.base` in `tokens.json`.
Light accent values are under `semantic.theme.light.accent`.
