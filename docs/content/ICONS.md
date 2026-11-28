# Icons

`JpIcon` is a preview component in `@jp-design-system/ui`.
It contains 44 original JP outline glyphs on a 16-unit grid.
The repository MIT license applies to these glyphs.
Projection slots also accept inline SVG from the application.

## Built-in glyphs

| Use                     | Names                                                                                                                                                                        |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Actions                 | `check`, `close`, `search`, `plus`, `minus`, `copy`, `edit`, `trash`, `download`, `upload`, `filter`, `settings`, `more-horizontal`, `refresh`, `sort`                       |
| Navigation              | `chevron-down`, `chevron-right`, `chevron-up`, `chevron-start`, `arrow-start`, `arrow-end`, `arrow-up`, `arrow-down`, `home`, `menu`, `panel-start`, `external-link`, `link` |
| Status and help         | `info`, `warning`, `check-circle`, `error`, `bell`, `star`, `help`                                                                                                           |
| Playback and visibility | `play`, `pause`, `eye`, `eye-off`                                                                                                                                            |
| People and work         | `user`, `calendar`, `clock`, `folder`, `file`                                                                                                                                |

Use `JpIconName` for a glyph name and `JP_ICON_PATHS` for the path data.
If application code handles every `JpIconName`, add cases or entries for new names.
See [the icon API](../COMPONENT_EXPANSION.md#foundations-and-navigation) and
[the source](../../libs/ui/src/lib/primitives/icon/icon.ts).

In Storybook, open **Primitives / Foundations / Icon / Catalog**.
Use the `size` control to examine the glyphs at each size.

Sizes `sm`, `md` and `lg` use semantic tokens. The default is `lg`.
The sizes are 16px, 20px and 24px in both densities.
The SVG viewBox remains a 16-unit grid.

Keep icons inside the control's size limits.
Use the size tokens instead of custom dimensions.
Colors come from `currentColor` and semantic parent tokens.

```html
<jp-button>
  <jp-icon name="plus" />
  Add service
</jp-button>

<jp-icon-button ariaLabel="Search players">
  <jp-icon name="search" />
</jp-icon-button>
```

## Accessible meaning

An empty `label` makes `JpIcon` decorative. Name an icon-only action on its
containing control; do not name both the icon and button. For a standalone
meaningful image, supply `label`. A status also must have understandable text,
rather than relying on a tooltip or color alone.

Projected decorative SVG uses `aria-hidden="true"` without a redundant title
or image role. Keep the projection marker expected by the component,
such as `[jpEmptyStateIcon]` or `[jpAppShellNavIcon]`.

## Authored SVG and licensing

Prefer the built-in glyph when it represents the action. For additional
geometry, use a 16-unit view box, `fill="none"`, `stroke="currentColor"`,
stroke width 1.5 and rounded caps/joins. Keep strokes inside the view box.
Align icons and labels through flex alignment and semantic gaps; let the label wrap without shrinking the icon.

Do not copy paths from another icon family into JP without an explicit
licensing and dependency decision. New glyphs must have known authorship and
license; the built-in JP set does not establish provenance for unrelated
consumer or historical Showcase artwork.

## Direction

`arrow-start`, `arrow-end`, `chevron-start`, `panel-start` and `chevron-right` mirror under an ancestor with `dir="rtl"`.
Other glyphs keep their orientation. The `sort` arrows stay vertical.
In Storybook, open **Primitives / Foundations / Icon / Directions** to compare the layouts.

For a projected arrow that points to the start or end, set the direction with application styles.
For example, use `:dir(rtl) { transform: scaleX(-1); }` on the projected SVG.
Let the built-in glyphs apply their own transforms.
