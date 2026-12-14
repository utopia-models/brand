# logo-design

Every Eagle mark (and any Utopia sub-mark) is made the same way: copy real, proven logos, draw in a tool the fleet can drive,
prove it at every size, let Tyler pick on a card, then ship it into the brand package.

- **Inputs:** a brief (what the mark must say, where it shows, sizes: 16 px favicon to 512 app icon), the [reference library](references.yaml), the current mark if one exists.
- **Outputs:** 3 drafts as one-path SVGs (`fill="currentColor"`, 64-unit box, monochrome), a proof page at `pages/eagle-ui/<run>/`
  (app icon dark and light, header lockup, favicon as real 16/32 px rasters, browser tab), screenshots in `/home/chief-of-staff/evidence/<run>/`,
  one card (`cards post --owner travis`), then the picked SVG in `packages/eagle-ui/logo/` and every Eagle surface.
- **Tools (researched 2026-12-14, links and prices on https://brand.utopiamodels.ai/eagle-ui/falcon/#tools):**
  1. Recraft API vector generation (https://www.recraft.ai/docs/api-reference/endpoints, about $0.04 an SVG) for wide exploration. Needs a key in the vault (spend, carded before buying).
  2. Hand-authored SVG (code) for the final one-path geometry; Inkscape CLI (https://inkscape.org/) for PNG and adaptive-icon exports.
  3. vtracer (https://github.com/visioncortex/vtracer) or vectorizer.ai to trace a raster sketch (Higgsfield, Recraft raster).
  4. Figma via its MCP server (token in vault: `cred find figma`) for a hand-off board when a designer joins.
  Skipped: Looka and Brandmark (template marks, no API), Illustrator (no headless API), Higgsfield as a logo tool (raster only).
- **Process (fixed):** brief -> pick 3 references from `references.yaml` -> 3 drafts -> proof sheet -> card to Tyler -> ship to the brand package.
  No gold or yellow in any mark; SVGs pass brand-lint rule G.
- **Done-check:** `curl -s https://brand.utopiamodels.ai/eagle-ui/falcon/marks.json | grep -q eagle-1` (the current run's proof is live) and, once picked,
  the chosen SVG is in `packages/eagle-ui/logo/` and served on eagleeye.sh.

Runs: 2026-12-14 falcon -> eagle (UTO-19553): references USPS sonic eagle, Philadelphia Eagles head, Twitter bird; style reference the current Eagle Eye falcon.

Run 2, 2026-12-14 wide exploration (UTO-19586, https://brand.utopiamodels.ai/eagle-ui/explore/): Tyler asked for more ideas, in colour,
"completely different too", drawn from Utopia's own brand. 14 directions (c01-c14) generated from code:
`npm pack @radix-ui/colors@3 && tar xzf radix-ui-colors-3.0.0.tgz && node eagle-ui-work/logo-design/gen-marks.mjs $PWD/package/index.js eagle-ui-work/logo-design/eagles.json pages/eagle-ui/explore`.
Family system: base tile = Eagle Eye; live dot = Eagle Live; prompt badge = Agent Eagle; plus badge = Eagle services.
Raster AI tools held by the fleet had no image credit (Gemini free tier, OpenRouter, Higgsfield); Recraft key job fleet-481k2 ($20 cap, card 7800).

Run 3, 2026-12-14 final round (fleet-lu335, https://brand.utopiamodels.ai/eagle-ui/final/): Tyler moved c05 "Akhet eye" to the final.
Three refinements in the Clear sky palette (Radix slate + cyan), each copied from a named system: A Flat Akhet (Material Design product
icon keylines), B Falcon eye (Twitter bird circle construction; keeps the falcon's lens eye and tear-line stripe), C Bold Akhet (Paul Rand
simplification, 16 px first). Lockups copy Linear's mark + sentence-case wordmark; the wordmark is outlined from Geist SemiBold. The 16 px
favicons are hand-drawn pixel grids (`PIX` in the generator), not downscales. Regenerate:
`mkdir -p /tmp/mt && (cd /tmp/mt && npm i fontkit@2 sharp@0.33 @radix-ui/colors@3 geist@1) && node eagle-ui-work/logo-design/gen-final.mjs /tmp/mt .`
Writes `pages/eagle-ui/final/` (marks.json, per-variant SVG + 512/192/32/16 PNG) and drafts in `packages/eagle-ui/logo/final/`.

Run 3 v2, 2026-12-14 (UTO-19728): Tyler: "let's try to create some designs where you're not indenting the pyramids and the pyramids
stay as is" (rejected design R-07). The three variants were redrawn with whole pyramids and the eye above or between them. `gen-final.mjs`
enforces R-07 and fails the run if any pyramid is not a plain triangle, the eye comes within 1.5 units of a pyramid, an SVG has a
clip-path or mask, or a 16 px pyramid is not whole or touches the eye.

Run 3 round 3, 2026-12-14 (UTO-19728): Tyler said the pyramids did not line up with the blue eye. He leans to Flat (with Bold as
the second option) and wants the family covered: Eagle Eye, Eagle Live, Agent Eagle and Resource kit. Both weights are now drawn on Material's
product icon keylines (64 = 192 dp / 3). The pyramids are mirrored on one baseline, the sun sits on the centre axis, and every gap is 4 units.
Each product adds one badge in the top right: none, a live dot, a prompt badge or a stack badge. `gen-final.mjs` checks the baseline,
mirror symmetry (within 0.5), the eye on the axis, equal clearances and badge clearance at every size including the 16 px grids. Round 3
also sits at the top of https://brand.utopiamodels.ai/eagle-ui/explore/, the every-iteration page.

Run 3 round 4, 2026-12-14 (UTO-19728): Tyler asked for "pyramids with real Giza proportions, wider than tall and symmetric, with a lit
face and a shadow face ... glowing light from the eagle eye over the pyramids at sunrise". There are three directions: Twin Akhet,
Giza dawn and Rising capstone. Each has a hero icon at 512/192 (gradient sky, glow, rays, sand-light particles, stone coursing) and flat
32/16/mono/lockups, for all four products. `gen-final.mjs` checks the Giza slope (51.84 +/- 1 deg), symmetry about each pyramid's own
axis, one horizon, no touching pyramids, eye and badge clearance, and no gradients below hero size; the 16 px pixel grids are checked
the same way. Round 3 is archived at pages/eagle-ui/final/r3/. Recraft was not used: there is no key in the vault yet (job fleet-481k2 is open).

## What worked

- Hand-built SVG from code, with many directions on one sheet. Tyler, 12-14: "when you gave the 14 directions, the SVG made from code,
  they actually look really good. The 14 suggestions actually were really, really good." Keep this method: finals are code SVG
  (generator + checks). Recraft or another tool is optional and only for exploration.
- Round 4: Eagle Live gets no red and no recording dot. Tyler, 12-14: "I don't like the red component at the top ... I don't really
  like the red." Eagle Live's element is broadcast arcs from the eye in the official blue. `gen-final.mjs` fails if any product element is
  red or ruby.

## Twin variations, 2026-12-14 (UTO-19728)

Tyler, on round 4: "for the Eagle product branding, I don't like it ... I don't like the glow from it ... it looks very amateur ...
It's like just static beams coming out of it ... I'm thinking we do the twin. So let's just do twin, but do variations and iterations
of twin." So `gen-twin.mjs` builds 14 Twin variations (two mirrored Giza pyramids with the eagle eye between them) for all four
products: app icon and favicons 32/16, at https://brand.utopiamodels.ai/eagle-ui/twin/. Each variation names the reference it copies.
Regenerate: `node eagle-ui-work/logo-design/gen-twin.mjs <tools dir> .`

- **What worked:** hand-built SVG in code, many directions on one sheet (the 14 directions Tyler praised, quoted above).
- **Rejected:** the round 4 Akhet glow and beams. Tyler: "looks very amateur", "static beams". `gen-twin.mjs` fails on any
  radial gradient outside the eye and on any translucent overlay, so beams, rays and haze cannot come back.
- **References:** Tyler, 12-14: "research other companies as well that have logos ... integrate resources as well". The reference set
  is in `references.yaml` and in the resource kit as `brand-logo-family-references`.

## Twin round 2, 2026-12-14 (UTO-19728)

Tyler: "Could we do iterations on crafted depth? I also like Horizon and Classic Twin ... those 3 are good to keep" and "10, 1, and
12, those we can keep. Let's do iterations on the rest. Remove the rest and let's do iterations and some brand new ideas as well."
Also: "iterations on the blue so that we have different shades" and "really try to have that like magic type of look ... abstract,
really detailed oriented look, like something that you would see in a museum."

`gen-twin.mjs` now keeps #1, #10 and #12 exactly and numbers every new item from #15:
- #15-#25: iterations of #1, #10 and #12
- #26-#30: museum-grade ideas (guilloché, Op-art, faceted glass, Homage to the Square, layered paper), with hero icons at 512 and flat favicons
- #31-#39: the kept marks in sky, ocean and two-tone blues

Each new item names the work or mark it copies. Every eye is checked for at least 3:1 contrast against its tile (WCAG 1.4.11).
The other round-1 variations sit in a collapsed "Removed" block. R-07 and R-08 are checked for every item.

## Twin round 3, 2026-12-14 (UTO-19728)

Tyler: "I really, really like 39 two-tone blue. Could we do iterations on that to make it pop ... I like 30. I like 36 to some
extent, along with 35". Also: "iterations on the I as a whole ... some more emotion to it", "I really like the idea of layered paper. It's
still not nearly good enough yet", "I also like 21 ... I also like 20 ... the sphere eye with a ground plane", "I actually do like 28".

**Kept:** #1, #10, #12, #20, #21, #28, #30, #35, #36 and #39. #39 is the working mark: its id and SVG stay stable, and `/eagle-ui/brand/` reads it.

**New:**
- #40-#47: #39 iterations (deeper two-tone, edge light, emotional eyes, paper, engraved, night depth)
- #48-#53: layered paper (stacked layers with crisp offset shadows)
- #54-#63: iterations of #35, #36, #20 and #21, including the sphere eye over a ground plane with a stepped contact shadow
- #64-#66: #28 faceted glass

**Eyes:** 15 eye bases with emotion (focused, fierce, calm, wise, alert, falcon, hooded, hunter, side glance, hypnotic, sage, gentle,
proud, determined, curious), each in two variants. No two new items share an eye; the generator checks this.
Paper eye discs must stay inside the eye circle. R-07 and R-08 still apply.

## Shipped: #46 (#39 engraved), 2026-12-14

Tyler: "Let's go with 39 Horizon two-tone blue, but I want everything saved because I may change things up later", then "let's go
with 4639" and "ship 4639 engraved as the eagle logo". Every round is frozen in `pages/eagle-ui/archive/`, with a tag `eagle-mark-<id>`
for each; `scripts/archive-guard.mjs` keeps the archive append-only in CI. `current` is `twin-r3/n46`. Its kit is in
`packages/eagle-ui/logo/marks/twin-r3-n46/` (`gen-twin.mjs --kit 46`). `rollout.mjs` writes `packages/eagle-ui/logo/current/` and copies
the files into other repos per `rollout-targets.json`.
