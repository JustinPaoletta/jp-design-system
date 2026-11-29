# @jp-design-system/tokens

The token package includes ESM utilities, TypeScript declarations, generated CSS and resolved token JSON.
The default appearance uses the dark theme, gold accent and default density.

Import the stylesheet once in application global styles:

```css
@import '@jp-design-system/tokens/fonts.css';
@import '@jp-design-system/tokens/tokens.css';
```

`fonts.css` loads the included Inter font from local files. The package includes the font license in `fonts/LICENSE.txt`. Omit this import if your application supplies its own font. Set `--jp-font-family-base` to that font.

`tokens.css` contains both themes, all three accent families and compact overrides.
Use `@jp-design-system/tokens/tokens.compact.css` as an optional second import.
`@jp-design-system/tokens/tokens.json` exports resolved token data.

```ts
import { JP_DEFAULT_ACCENT, getAccentSelector, type JpAccentFamily } from '@jp-design-system/tokens';

const accent: JpAccentFamily = JP_DEFAULT_ACCENT;
const selector = getAccentSelector(accent);
```

Set `data-jp-theme="light"` on `<html>` to select the light theme.
Use `data-jp-accent` on the application container to select `gold`, `neon` or `cobalt`.
Set `data-jp-density="compact"` to select compact density.
Use semantic CSS variables to style the UI.
Token utilities do not modify the DOM or install a stylesheet.

Install the built local `.tgz` file; registry publication is not configured by the repository build. To edit/regenerate tokens, use the [source repository](https://github.com/JustinPaoletta/jp-design-system), where JSON sources live under `libs/tokens/src/tokens`. Build commands and source paths are for a repository checkout, not this installed package. The repository also contains distribution, API, quality, and security documentation.
