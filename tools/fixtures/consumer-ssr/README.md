# SSR package fixture

This fixture checks server rendering and hydration of the installed UI and token archives.
It runs in the Package consumer CI job and the release dry-run.

## Add a case

1. Add a pair of files under `cases/`, with names such as `search.ts` and `search.json`.
2. Export a standalone Angular component named `Fixture` in the TypeScript file.
3. Use `jp-ssr-` followed by the file name without the extension as the selector for that component.
4. Import the public component or directive from `@jp-design-system/ui` and use it in the template.
5. Add a JSON entry with the public export name, a unique CSS selector and a text or attribute assertion.
6. Run `npm exec -- nx run packages:ssr-smoke`.

Use the selector for an output node of the component or directive.
For a projection directive, select the projected content.
The fixture checks the node before and after hydration.

```json
[
  {
    "name": "JpFieldControl",
    "selector": "jp-ssr-search input",
    "attribute": { "name": "id", "value": "search-field" }
  }
]
```

To test an interaction, add a file such as `search.mjs`.
Export `async function check(page)`.
The fixture calls it with a hydrated Playwright page.
