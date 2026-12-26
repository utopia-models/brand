# Eagle mark

The current mark is **family r1** (fleet#18945, 12-26): Eagle Eye the eagle in gold sand, Eagle Live the voice feathers, Resource Kit
the woven star, with the written wing as the Eagle Eye top bar. It replaced #46 engraved.
The pointer is `current` in `pages/eagle-ui/archive/rounds.json` (`family-r1/n1`). Every round is frozen in `pages/eagle-ui/archive/`.

- `marks/<round>-n<num>/` holds the kit for one mark. It has the source SVGs: hero, flat and 16 px pixel grid per product, lockups,
  OG images, mono and the adaptive foreground. Twin kits are built by `eagle-ui-work/logo-design/gen-twin.mjs <tools> . --kit <num>`, the family kit by `family/gen-family.mjs <tools>`.
- `current/` holds the rasters of the current mark. It is written by `eagle-ui-work/logo-design/rollout.mjs` and served at
  https://brand.utopiamodels.ai/v1/eagle-ui/logo/. Contents:
  - icon 512/192/1024, flat 512/192, favicon 32/16, `.ico` and `.svg`, apple-touch
  - maskable 512, adaptive foreground and monochrome, splash
  - mono, lockups for dark and light, a 1200x630 OG image, and the top-bar wing (bronze and gold)
  - `products/<eye|live|kit>/` holds the same set for each product
- Token roles: `--eagle-color-mark` (small, on a page), `--eagle-color-mark-large` and `--eagle-color-mark-tile`. Flat small sizes are
  the plain one-colour cut in pale gold on the tile.

**Switching the mark:** change `current` in rounds.json and run `node eagle-ui-work/logo-design/rollout.mjs <tools> [<repo>=<clone> ...]`.
`rollout-targets.json` lists every file in other repos. Then open one PR per repo.
The older folders (`options/`, `final/`, `akhet-eye/`) are earlier drafts, kept as history.
