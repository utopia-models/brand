# Eagle mark

The current Eagle mark is **#46: #39 Horizon two-tone, engraved**. Tyler, 12-14: "ship 4639 engraved as the eagle logo."
The pointer is `current` in `pages/eagle-ui/archive/rounds.json` (`twin-r3/n46`). Every round is frozen in `pages/eagle-ui/archive/`.

- `marks/<round>-n<num>/` holds the kit for one mark. It has the source SVGs: hero, flat and 16 px pixel grid per product, lockups,
  OG images, mono and the adaptive foreground. Built by `eagle-ui-work/logo-design/gen-twin.mjs <tools> . --kit <num>`.
- `current/` holds the rasters of the current mark. It is written by `eagle-ui-work/logo-design/rollout.mjs` and served at
  https://brand.utopiamodels.ai/v1/eagle-ui/logo/. Contents:
  - icon 512/192/1024, flat 512/192, favicon 32/16, `.ico` and `.svg`, apple-touch
  - maskable 512, adaptive foreground and monochrome, splash
  - mono, lockups for dark and light, and a 1200x630 OG image
  - `products/<eye|live|agent|kit>/` holds the same set for each product
- Token roles: `--eagle-color-mark-light`, `--eagle-color-mark-deep` and `--eagle-color-mark-tile`. Flat small sizes use the
  official blue, `--eagle-color-accent`.

**Switching the mark:** change `current` in rounds.json and run `node eagle-ui-work/logo-design/rollout.mjs <tools> [<repo>=<clone> ...]`.
`rollout-targets.json` lists every file in other repos. Then open one PR per repo.
The older folders (`options/`, `final/`, `akhet-eye/`) are earlier drafts, kept as history.
