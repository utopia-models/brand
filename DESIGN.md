---
version: alpha
name: Eagle family
description: The one look of Eagle Eye, Eagle Live and Resource Kit. Pale gold on ivory or near-black.
colors:
  primary: "#EBE2C2"
  family:
    pale-gold: "#EBE2C2"
    bronze: "#6D5D2C"
    light-gold: "#E7D8A6"
    sand: "#D8C89C"
    light-blue: "#D6ECF5"
    ivory: "#FAF7F0"
    ink: "#141416"
    night: "#0E0E10"
    night-ink: "#EDEBE6"
  light:
    bg: "#FAF7F0"
    bg-deep: "#F9F9F8"
    surface: "#F9F9F8"
    surface-2: "#F1F0EF"
    surface-hover: "#E9E8E6"
    surface-active: "#E2E1DE"
    border: "#DAD9D6"
    border-strong: "#8D8D86"
    text: "#141416"
    muted: "#63635E"
    subtle: "#63635E"
    accent: "#EBE2C2"
    accent-hover: "#EBE2C2"
    accent-ink: "#141416"
    accent-text: "#6D5D2C"
    accent-subtle: "#F1F0EF"
    badge-text: "#6D5D2C"
    link: "#6D5D2C"
    focus: "#6D5D2C"
    success: "#1D3B31"
    warning: "#582D1D"
    error: "#CA244D"
    success-solid: "#29A383"
    error-solid: "#E54666"
    mark: "#6D5D2C"
    mark-large: "#EBE2C2"
    mark-light: "#EBE2C2"
    mark-deep: "#7D7352"
    mark-tile: "#0E0E10"
  dark:
    bg: "#0E0E10"
    bg-deep: "#0E0E10"
    surface: "#191918"
    surface-2: "#222221"
    surface-hover: "#2A2A28"
    surface-active: "#31312E"
    border: "#3B3A37"
    border-strong: "#6F6D66"
    text: "#EDEBE6"
    muted: "#B5B3AD"
    subtle: "#B5B3AD"
    accent: "#EBE2C2"
    accent-hover: "#EBE2C2"
    accent-ink: "#141416"
    accent-text: "#EBE2C2"
    accent-subtle: "#222221"
    badge-text: "#EBE2C2"
    link: "#EBE2C2"
    focus: "#EBE2C2"
    success: "#1FD8A4"
    warning: "#FFA057"
    error: "#FF949D"
    success-solid: "#29A383"
    error-solid: "#E54666"
    mark: "#EBE2C2"
    mark-large: "#EBE2C2"
    mark-light: "#EBE2C2"
    mark-deep: "#7D7352"
    mark-tile: "#0E0E10"
---

# Eagle family design

Read this before drawing or building anything for Eagle Eye, Eagle Live or Resource Kit. It follows the
[DESIGN.md](https://github.com/google-labs-code/design.md) format (alpha). The front matter is for reading; code takes its
colours from the tokens, never from a hex typed by hand.

## Overview

One family, one look: pale gold, ivory and near-black, and one mark per product. The look ships as shared tokens and
assets so that any screen picks it up while the products change.

- Colour source: [`packages/tokens/src/eagle.json`](packages/tokens/src/eagle.json) (`family`), turned into roles by
  [`packages/tokens/eagle.mjs`](packages/tokens/eagle.mjs) (`roles()`).
- On a page: load `https://brand.utopiamodels.ai/v1/tokens.css`, then `https://brand.utopiamodels.ai/v1/eagle-tokens.css`,
  and use `var(--eagle-color-<role>)`.
- Marks: [`packages/eagle-ui/logo/marks/family-r1-n1/`](packages/eagle-ui/logo/marks/family-r1-n1/).
- Parts: https://brand.utopiamodels.ai/eagle-ui/

## Colours

Pale gold `#EBE2C2` is the only accent. No family surface uses a blue or cyan accent.

| | Ivory (light) | Dark |
|---|---|---|
| Page | `#FAF7F0` | `#0E0E10` |
| Text | `#141416` | `#EDEBE6` |
| Gold text, links, focus, small marks | bronze `#6D5D2C` | pale gold `#EBE2C2` |
| Pale gold | fill or large artwork only | marks, lines and buttons |
| Text on a pale gold fill | ink `#141416` | ink `#141416` |

- Every text and control pair meets [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/#contrast-minimum) in both themes; the
  pairs are listed as `PAIRS` in `eagle.mjs`. Pale gold is never text on ivory (1.21 to 1; bronze is 6.03).
- Success, warning and error keep their own colours.
- Light gold `#E7D8A6`, sand `#D8C89C` and light blue `#D6ECF5` are named swatches that no surface uses.
- Neutrals are the [Radix sand scale](https://www.radix-ui.com/colors) between the family's page and ink.
- Public sites are ivory (the preview band on eagleeye.sh stays dark). The Eagle Eye app, owner console and Android app
  follow the device. The Eagle Live call window and its Android app are always dark.
- The brand lint allows exactly the family's golds, and only in the files `.brand-lint.json` `familyGoldAllow` lists; every
  other gold fails.

## Marks

| Product | Mark | Meaning (from `kit.json`) | Made from | Files |
|---|---|---|---|---|
| Eagle Eye | The curved eagle head in gold sand; the top bar shows the written wing | The curved eagle, ʿuqāb, in gold sand: sight as baṣīra, insight, not only the eye. | Sand relief; the wing is feathers drawn from the word ʿuqāb in [Amiri](https://github.com/aliftype/amiri) (SIL OFL 1.1), kept as paths | `hero-eye.svg`, `flat-eye.svg`, `fav16-eye.svg`, `lockup-eye-{light,dark}.svg` |
| Eagle Live | Seven voice feathers in carved gold | Seven eagle feathers standing at the heights of a voice, carved in gold: the call, heard. | Carved relief | `hero-live.svg`, `flat-live.svg`, `fav16-live.svg`, `lockup-live-{light,dark}.svg` |
| Resource Kit | The woven eight-point star of tilework, engraved | The woven eight-point star of tilework, two squares over and under, engraved; not the Rub el Hizb. | Engraved relief of two squares | `hero-kit.svg`, `flat-kit.svg`, `fav16-kit.svg`, `lockup-kit-{light,dark}.svg` |

- Each mark has a detailed cut (`hero-*`) and a plain one-colour cut (`flat-*`, `fav16-*`). Use the plain cut wherever
  the detail does not hold, and always at 48 px and below.
- App icons sit on `#0E0E10`.
- On a page a mark has no tile: bronze when small on ivory, pale gold when large on ivory, pale gold on dark.
- The Eagle Eye top bar shows the written wing (`wing-bronze.svg` on ivory, `wing-gold.svg` on dark).
- Ready sizes of the current Eagle mark set are in [`packages/eagle-ui/logo/current/`](packages/eagle-ui/logo/current/)
  (the other two products under `products/<id>/`).

### Redraw

The recipe is [`eagle-ui-work/logo-design/family/`](eagle-ui-work/logo-design/family/): `gen-family.mjs` (writes the kit),
`marks.html` (detailed crafts), `plain.mjs` (plain cuts and wing), `crafts.json` (craft tones). Never edit a generated file.

```sh
# <tools dir>: npm i sharp@0.33 fontkit@2 geist@1 playwright (with its Chromium; the crafts need canvas ctx.filter)
node eagle-ui-work/logo-design/family/gen-family.mjs <tools dir>
node eagle-ui-work/logo-design/rollout.mjs <tools dir> [<repo>=<clone dir> ...]
```

### Changing a colour or a mark

Make the change here, never in a product repo. It reaches each surface by its existing rollout: tokens by this repo's build
and deploy; marks by `rollout.mjs` and one pull request per repo (`eagle-ui-work/logo-design/rollout-targets.json` lists
the files); the Android app follows in a new APK.

## Do and Don't

Do:

- Take colours from the tokens and marks from the kit.
- Keep text on a pale gold fill in ink `#141416`.
- Give each product its own mark.
- Put large pale gold artwork only where artwork or a background already is.

Don't:

- Don't use Eagle Eye imagery (the eagle, the wing, the ayn, the star eagle) for Eagle Live or Resource Kit.
- Don't use anything sacred as a symbol: no verse, no name of God, no crescent, no mosque.
- Don't add a second accent or another gold, and don't use shiny gradient gold or glow.
- Don't change a layout, flow, row, chip or timeline to apply the look.
- Don't put a video, frame or caption copied from a reel into a public repo; link to the reel or its source.
- Don't put real leads or people in a screenshot.

## Sources

Entries in [utopia-models/resource-kit](https://github.com/utopia-models/resource-kit) that shaped the look, by id:

- [`ui-reel-creative-reference-library`](https://github.com/utopia-models/resource-kit/blob/5d0de843c2f13f92c1f08d6d025d5f2c039fab00/map.yaml?plain=1#L13700): a reference library turned into a creative-direction skill.
- [`ui-reel-reference-bookmarks-ads-film`](https://github.com/utopia-models/resource-kit/blob/5d0de843c2f13f92c1f08d6d025d5f2c039fab00/map.yaml?plain=1#L13720): restrained gold on ivory, from print ads.
- [`ui-reel-visual-fluency`](https://github.com/utopia-models/resource-kit/blob/5d0de843c2f13f92c1f08d6d025d5f2c039fab00/map.yaml?plain=1#L13743): name each element and its meaning before drawing.
- [`ui-reel-crew-roster-hud`](https://github.com/utopia-models/resource-kit/blob/5d0de843c2f13f92c1f08d6d025d5f2c039fab00/map.yaml?plain=1#L13765): one glyph system for a family of products.
- [`ui-reel-agents-with-taste`](https://github.com/utopia-models/resource-kit/blob/5d0de843c2f13f92c1f08d6d025d5f2c039fab00/map.yaml?plain=1#L13785): interface taste written down as skills.
- [`ui-reel-one-accent-colour-system`](https://github.com/utopia-models/resource-kit/blob/5d0de843c2f13f92c1f08d6d025d5f2c039fab00/map.yaml?plain=1#L13805): one accent with fixed jobs.
- [`ui-reel-two-tone-slate-system`](https://github.com/utopia-models/resource-kit/blob/5d0de843c2f13f92c1f08d6d025d5f2c039fab00/map.yaml?plain=1#L13825): a dark ground alternating with ivory.
- [`ui-reel-named-aesthetics`](https://github.com/utopia-models/resource-kit/blob/5d0de843c2f13f92c1f08d6d025d5f2c039fab00/map.yaml?plain=1#L13845): name the aesthetic first.
- [`visuals-arena`](https://github.com/utopia-models/resource-kit/blob/5d0de843c2f13f92c1f08d6d025d5f2c039fab00/map.yaml?plain=1#L13069): star maps as the reference for thin gold line drawing.
