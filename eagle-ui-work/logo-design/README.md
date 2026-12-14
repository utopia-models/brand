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
