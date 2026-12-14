// node --test packages/tokens/test/: Clear sky (the Eagle products palette) passes WCAG 2.2 AA in light and dark, carries no gold,
// and defines every Geist and Utopia name eagle-ui.css reads. Runs in CI on every PR (deploy.yml -> npm run build -> build:tokens).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MODES, checks, vars, roles, eagle, contrast } from "../eagle.mjs";
const here = dirname(fileURLToPath(import.meta.url));

for (const mode of MODES) {
  test(`Clear sky ${mode}: every text pair >= 4.5:1, every border, focus and fill >= 3:1 (WCAG 2.2 AA 1.4.3, 1.4.11)`, () => {
    assert.deepEqual(checks(mode).filter((c) => !c.pass), []);
  });
  test(`Clear sky ${mode}: 12 steps per scale`, () => {
    for (const [k, s] of Object.entries(eagle.modes[mode])) assert.equal(s.length, 12, k);
  });
}

const hsl = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
  if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); let hu = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hu *= 60; if (hu < 0) hu += 360; return [hu, s, l]; };
test("no gold: no Clear sky value has a yellow/gold/amber hue (35-62 deg, saturation > 35%), as brand-lint rule G", () => {
  for (const mode of MODES) for (const [k, v] of Object.entries(vars(mode))) {
    const [h, s] = hsl(v.slice(0, 7)); assert.ok(!(h >= 35 && h <= 62 && s > 0.35), `${mode} ${k} ${v} hue ${h.toFixed(0)}`);
  }
});

test("every --ds-* and --uto-color-* that eagle-ui.css reads is re-pointed by Clear sky", () => {
  const css = readFileSync(join(here, "../../eagle-ui/src/eagle-ui.css"), "utf8");
  const used = [...new Set([...css.matchAll(/var\((--(?:ds|uto-color)-(?!eagle-)[a-z0-9-]+)/g)].map((m) => m[1]))];
  for (const mode of MODES) { const v = vars(mode); assert.deepEqual(used.filter((u) => !(u in v)), [], mode); }
});

test("tokens.json color.eagle is Clear sky as eagle.mjs generates it (no drift)", () => {
  const t = JSON.parse(readFileSync(join(here, "../src/tokens.json"), "utf8")).color.eagle;
  for (const mode of MODES) {
    const r = roles(mode);
    for (const [k, x] of Object.entries(t[mode])) if ("$value" in x) assert.equal(x.$value, r[k], `${mode} ${k}`);
    assert.deepEqual(Object.values(t[mode].neutral).map((x) => x.$value), eagle.modes[mode].slate);
    assert.deepEqual(Object.values(t[mode].cyan).map((x) => x.$value), eagle.modes[mode].cyan);
  }
});

test("every --uto-color-geist-* name tokens.css defines (bar amber) is re-pointed by Clear sky", () => {
  const css = readFileSync(join(here, "../dist/tokens.css"), "utf8");
  const names = [...new Set([...css.matchAll(/(--uto-color-geist-[a-z0-9-]+)\s*:/g)].map((m) => m[1]))].filter((n) => !/amber/.test(n));
  for (const mode of MODES) { const v = vars(mode); assert.deepEqual(names.filter((n) => !(n in v)), [], mode); }
});

test("Eagle mark #46: the two blues are Radix cyan dark 12 and 7 on the dark tile, in both modes, and read against the tile", () => {
  for (const mode of MODES) { const r = roles(mode);
    assert.equal(r["mark-light"], eagle.modes.dark.cyan[11]); assert.equal(r["mark-deep"], eagle.modes.dark.cyan[6]); assert.equal(r["mark-tile"], eagle.modes.dark.slate[0]);
    // WCAG 2.2 1.4.11: the eye's light half carries its outline (>= 3:1); the two blues stay distinct from each other (>= 3:1);
    // the flat favicon eye is the official blue (>= 3:1). The deep end alone is 2.93:1 on the tile, held only by the lower rim.
    assert.ok(contrast(r["mark-light"], r["mark-tile"]) >= 3); assert.ok(contrast(r["mark-light"], r["mark-deep"]) >= 3); assert.ok(contrast(r.accent, r["mark-tile"]) >= 3);
    assert.equal(contrast(r["mark-deep"], r["mark-tile"]), 2.93);
  }
  // the UI accent stays the official blue
  for (const mode of MODES) assert.equal(roles(mode).accent, eagle.modes[mode].cyan[8]);
});
