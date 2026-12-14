# component-library

The `@utopia-models/eagle-ui` package (fleet-g23bf, UTO-19508): button, filter button and sheet, list row, cards, chips, page
header, nav, tabs, empty state, forms, table, timeline. Copied from Vercel Geist, drawn only with brand tokens.

- **Inputs:** `packages/tokens/src/tokens.json`, `packages/eagle-ui/src`, the chosen mark from logo-design and the chosen palette.
- **Outputs:** https://brand.utopiamodels.ai/v1/eagle-ui.css, the versioned tarball `https://brand.utopiamodels.ai/v1/eagle-ui/eagle-ui-<version>.tgz`
  (web CSS, React, React Native, theme, lint), docs at https://brand.utopiamodels.ai/eagle-ui/.
- **Tools:** npm workspaces, Storybook, `packages/eagle-ui/lint/eagle-ui-lint.mjs` (consumers run it over their `eagle-ui.lint.json`).
- **Actions:** edit `packages/eagle-ui`, bump the version, `npm run release -w @utopia-models/eagle-ui`, merge the PR (CI deploys); consumers bump the tarball URL.
- **Done-check:** `curl -s -m 20 https://brand.utopiamodels.ai/v1/eagle-ui.css | grep -q eui-btn`
