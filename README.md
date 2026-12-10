# Utopia brand kit

The one source of how every Utopia surface looks: **gold sand and magic particles**. A site imports the kit; it never copies code in.

- Storybook (every part, live): https://brand.utopiamodels.ai
- Static bundle for plain HTML pages: `https://brand.utopiamodels.ai/v1/{tokens.css,sand.js}`
- The written standard: https://github.com/utopia-models/fleet/blob/main/catalog/techdocs/utopia-brand/docs/standard.md
- Catalog entity: `component:default/utopia-brand-kit` (System `utopia-brand`, Group `brand`)

```
packages/
  tokens/       CSS variables + JSON (ink #0a0907, gold #d4a94e, Archivo 600)
  sand-engine/  the particle engine, extracted from the original utopiamodels.ai home
  scenes/       pyramid, sun and rays, the Akhet mark, the builder's cord
  ui/           sand nav, button, card, page shell (vanilla DOM)
templates/      sand-home, sand-page, sand-pricing, sand-labs
stories/        Storybook (MIT) stories for each part
```

A page is data plus one call:

```html
<link rel="stylesheet" href="https://brand.utopiamodels.ai/v1/tokens.css">
<script type="module">
  import { renderPage } from "https://brand.utopiamodels.ai/v1/sand.js";
  renderPage("sand-page", await (await fetch("./page.json")).json());
</script>
```

Start a new page from Backstage: **New Utopia page** (scaffolds `sand-page`, registers `dependsOn: utopia-brand-kit`).

`npm ci && npm run build` builds Storybook plus the bundle into `dist/site`; `npm run deploy` publishes it (Cloudflare Workers static assets). Prior art: Supabase monorepo `packages/` layout, Spotify Encore, Backstage System Model.
