# Eagle UI (`@utopia-models/eagle-ui`)

The design system every Eagle surface uses: Eagle Eye (eagleeye.sh, app.eagleeye.sh, the Android app), Eagle Live, Agent Eagle,
Eagle services. Copied from Vercel Geist (https://vercel.com/geist), drawn only with the Utopia brand tokens (`packages/tokens`).
It holds no colour of its own; gold never appears (gold lives only in the utopiamodels.ai front-page sand).

| Layer | Path | Served at |
|---|---|---|
| CSS components (`eui-` classes) | `src/eagle-ui.css` | https://brand.utopiamodels.ai/v1/eagle-ui.css (and `/v1/eagle-ui/<version>/eagle-ui.css`) |
| React (web) | `src/react/index.js` | `@utopia-models/eagle-ui/react` |
| React Native | `src/native/index.js` (StyleSheet; one Compose `@Composable` per component later) | `@utopia-models/eagle-ui/native` |
| Eagle palette (Pearl: Radix sand + violet, light and dark; UTO-19582) | `color.eagle` in `packages/tokens/src/tokens.json`; `theme.eagle.{dark,light}` | `--uto-color-eagle-{dark,light}-*` in https://brand.utopiamodels.ai/v1/tokens.css |
| Theme for native | `src/theme.js`, generated from `packages/tokens/src/tokens.json` by `npm run build -w @utopia-models/eagle-ui` | `@utopia-models/eagle-ui/theme` |
| Usage lint | `lint/eagle-ui-lint.mjs` (`eagle-ui-lint`, reads `eagle-ui.lint.json`) | `/v1/eagle-ui/eagle-ui-lint.mjs` |
| Docs (Geist-docs layout) | `docs/index.html`, `docs/examples.js`; Storybook stories `stories/EagleUi.stories.js` | https://brand.utopiamodels.ai/eagle-ui/ |
| Logo options (draft, not shipped) | `logo/options/`, `pages/eagle-ui/logos/` | https://brand.utopiamodels.ai/eagle-ui/logos/ |

Install in an app: `npm i https://brand.utopiamodels.ai/v1/eagle-ui/eagle-ui-<version>.tgz`. The tarball is immutable per version:
any change to `src/` bumps `version` in `package.json` and runs `npm run release -w @utopia-models/eagle-ui`, which freezes the tarball and CSS into `releases/` (committed) so every published version stays served.

Change a look here, in the component, never in one page. Tests: `npm test -w @utopia-models/eagle-ui`.
