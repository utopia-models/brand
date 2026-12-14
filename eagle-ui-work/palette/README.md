# palette

The colours every Eagle surface uses, as tokens, copied from a proven brand system and checked for contrast.

- **Inputs:** a named source system (link), the token roles: bg, surface, surface-2, border, text, muted, accent, accent-ink,
  accent-text, success, warning, error.
- **Outputs:** options in `pages/eagle-ui/falcon/palettes.json` (each with source link, provenance and WCAG 2.2 AA checks),
  shown live at https://brand.utopiamodels.ai/eagle-ui/falcon/#palettes; the picked one written into `packages/tokens/src/tokens.json`
  as `--uto-color-*` and shipped in https://brand.utopiamodels.ai/v1/tokens.css.
- **Rules (enforced by `scripts/brand-lint.mjs`, run in CI and in every consumer repo):** no yellow, gold or amber hue (35-62 deg)
  anywhere outside the front-page sand; no colour literals outside the token file (ratchet baseline). Warning uses an orange
  below the gold band (Radix orange, https://www.radix-ui.com/colors).
- **Options (2026-12-14):** Geist + blue (Vercel Geist, today's library), Linear indigo, Stripe navy + blurple. All pairs pass AA.
- **Chosen (2026-12-14, UTO-19582):** Pearl from round 2 (Radix sand + violet, jade, orange, red; light and dark). Card 4a52d02f answer: "best for the future, not based on what already ships", so round 1 (Geist blue, Linear, Stripe) is superseded. Shipped additively as `color.eagle.{dark,light}` in `packages/tokens/src/tokens.json` (`--uto-color-eagle-*` in v1/tokens.css) and `theme.eagle` in eagle-ui 1.1.0; the Utopia `color.*` roles stay Geist. Next: eagle-ui components and Eagle Eye move onto `color.eagle`.
- **Done-check:** `curl -s https://brand.utopiamodels.ai/v1/tokens.css | grep -q -- '--uto-color-eagle-dark-accent: #6e56cf'` and `node scripts/brand-lint.mjs` exits 0.

Round 2 (UTO-19586): four future palettes from Radix Colors 12-step scales, light and dark, every text pair AA:
Iris (slate + iris), Clear sky (slate + cyan), Jade (sage + jade), Pearl (sand + violet, FLAG sand tie-in, warm greys only).
Regenerate: `node eagle-ui-work/palette/palgen.mjs <radix index.js> pages/eagle-ui/explore/palettes.json`. Live: https://brand.utopiamodels.ai/eagle-ui/explore/#palettes
