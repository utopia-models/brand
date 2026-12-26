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
- **Current (2026-12-26, fleet#18945): Pale gold** replaces Clear sky: `#EBE2C2` is the only accent, ivory and night pages, Radix sand. The
  Clear sky entry below is history; only its done-check line reads the current palette.
- **Superseded (2026-12-14 16:11Z):** Pearl (UTO-19582/19676, from card 4a52d02f "best for the future") shipped for minutes; Tyler's
  final pick on card 808bd36d (round 2) is Clear sky, which replaces it in `color.eagle`.
- **Chosen (2026-12-14, card 808bd36d, bead fleet-v2z4w): Clear sky** (Radix Colors slate + cyan, jade success, orange warning, ruby error).
  2026-12-14 ~17:35Z upgrade (Tyler: one official blue, red and green aligned with it): the official blue is cyan 9 `#00a2c7` in both
  modes and in the logo; success is Radix jade, error Radix ruby (cool hues matched to the cyan, Radix palette composition guide).
  Proof card: https://brand.utopiamodels.ai/eagle-ui/palette/
  Source `packages/tokens/src/eagle.json` (`packages/tokens/eagle-gen.mjs` from Radix), roles and Geist aliases in `packages/tokens/eagle.mjs`,
  shipped as `color.eagle.{dark,light}` in tokens.json (`--uto-color-eagle-*`, which eagle-ui.css reads), as
  https://brand.utopiamodels.ai/v1/eagle-tokens.css (re-points `--ds-*` and `--uto-color-*` for pages built on tokens.css; dark default,
  light by `prefers-color-scheme` or `data-theme="light"`) and in Eagle UI 1.3.0 `theme` (native). WCAG 2.2 AA and the no-gold hue rule are tested on every PR (`packages/tokens/test/eagle.test.mjs`, run by `npm run build`).
  The fill is cyan 9 in light too: a labelled button needs no 3:1 boundary (WCAG 2.2 Understanding 1.4.11); its label is 6.3:1. The Utopia surfaces keep Geist (`tokens.css`).
- **Done-check:** `curl -s https://brand.utopiamodels.ai/v1/eagle-tokens.css | grep -qi 'eagle-color-accent: #ebe2c2'` and `node scripts/brand-lint.mjs` exits 0.

Round 2 (UTO-19586): four future palettes from Radix Colors 12-step scales, light and dark, every text pair AA:
Iris (slate + iris), Clear sky (slate + cyan), Jade (sage + jade), Pearl (sand + violet, FLAG sand tie-in, warm greys only).
Regenerate: `node eagle-ui-work/palette/palgen.mjs <radix index.js> pages/eagle-ui/explore/palettes.json`. Live: https://brand.utopiamodels.ai/eagle-ui/explore/#palettes
