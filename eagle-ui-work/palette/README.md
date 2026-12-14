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
- **Chosen:** none yet; card to Tyler (UTO-19553). Until then the shipped tokens stay Geist neutral.
- **Done-check:** `curl -s https://brand.utopiamodels.ai/eagle-ui/falcon/palettes.json | grep -q geist-blue` and `node scripts/brand-lint.mjs` exits 0.

Round 2 (UTO-19586): four future palettes from Radix Colors 12-step scales, light and dark, every text pair AA:
Iris (slate + iris), Clear sky (slate + cyan), Jade (sage + jade), Pearl (sand + violet, FLAG sand tie-in, warm greys only).
Regenerate: `node eagle-ui-work/palette/palgen.mjs <radix index.js> pages/eagle-ui/explore/palettes.json`. Live: https://brand.utopiamodels.ai/eagle-ui/explore/#palettes
