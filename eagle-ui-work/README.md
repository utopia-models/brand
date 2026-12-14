# Eagle UI work

The System for how Eagle surfaces (Eagle Eye, Eagle Live, Agent Eagle, Eagle services) get their look. Owner: travis.
Four Components, each a short contract (inputs, outputs, tools, done-check). Prior art: Spotify Encore design system run as
owned components (https://spotify.design/article/reimagining-design-systems-at-spotify) and the Backstage System Model
(https://backstage.io/docs/features/software-catalog/system-model).

| Component | What it is | Lives in |
|---|---|---|
| [logo-design](logo-design/) | Reference library of real logos + tool stack + fixed process for every mark | `eagle-ui-work/logo-design/`, proof pages under `pages/eagle-ui/` |
| [palette](palette/) | Token sets: options, the chosen one, enforced by brand-lint | `pages/eagle-ui/falcon/palettes.json` (options), `packages/tokens/src/tokens.json` (shipped) |
| [component-library](component-library/) | The `@utopia-models/eagle-ui` package | `packages/eagle-ui/`, docs at https://brand.utopiamodels.ai/eagle-ui/ |
| [ui-review](ui-review/) | Desktop + phone (571 Pixel) screenshots and a card for every UI change | evidence under `/home/chief-of-staff/evidence/<topic>/` |

Catalog entry (draft for Architect review): [catalog-info.yaml](catalog-info.yaml).
First run: falcon -> eagle mark and the palette choice, https://brand.utopiamodels.ai/eagle-ui/falcon/ (UTO-19553).
