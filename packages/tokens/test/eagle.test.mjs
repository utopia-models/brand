// node --test packages/tokens/test/: Pale gold (the Eagle family palette, fleet#18945) passes WCAG 2.2 AA in light and dark,
// holds no gold but the family's named values, and defines every Geist and Utopia name eagle-ui.css reads. Runs in CI on every PR (deploy.yml -> npm run build -> build:tokens).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MODES, checks, vars, roles, eagle, neutral, contrast, css } from "../eagle.mjs";
import { execFileSync } from "node:child_process";
const here = dirname(fileURLToPath(import.meta.url));

for (const mode of MODES) {
  test(`Pale gold ${mode}: every text pair >= 4.5:1, every border, focus and fill >= 3:1 (WCAG 2.2 AA 1.4.3, 1.4.11)`, () => {
    assert.deepEqual(checks(mode).filter((c) => !c.pass), []);
  });
  test(`Pale gold ${mode}: 12 steps per scale`, () => {
    for (const [k, s] of Object.entries(eagle.modes[mode])) assert.equal(s.length, 12, k);
  });
}

test("every_pair_passes_both_modes", () => { for (const m of ["light", "dark"]) assert.ok(checks(m).every((c) => c.pass), m); });

test("accent_is_pale_gold", () => {
  for (const m of MODES) { const r = roles(m); assert.equal(r.accent, "#EBE2C2"); assert.equal(r["accent-hover"], "#EBE2C2"); assert.equal(r["accent-ink"], "#141416"); }
});

test("ivory_and_dark_pages", () => {
  assert.equal(roles("light").bg, "#FAF7F0"); assert.equal(roles("light").text, "#141416");
  assert.equal(roles("dark").bg, "#0E0E10"); assert.equal(roles("dark").text, "#EDEBE6");
});

test("bronze_carries_gold_text_on_ivory", () => {
  const l = roles("light"), d = roles("dark");
  for (const k of ["accent-text", "link", "focus", "mark"]) { assert.equal(l[k], "#6D5D2C", k); assert.equal(d[k], "#EBE2C2", k); }
  for (const r of [l, d]) { assert.equal(r["mark-large"], "#EBE2C2"); assert.equal(r["mark-tile"], "#0E0E10"); }
  assert.ok(contrast("#6D5D2C", "#FAF7F0") >= 4.5);
});

test("no_cyan_left", () => {
  const out = css().toLowerCase();
  assert.ok(!out.includes("cyan"));
  // Radix Colors v3 cyan and cyanDark, steps 1-12 (https://www.radix-ui.com/colors)
  const radixCyan = "fafdfe f2fafb def7f9 caf1f6 b5e9f0 9ddde7 7dcedc 3db9cf 00a2c7 0797b9 107d98 0d3c48 0b161a 101b20 082c36 003848 004558 045468 12677e 11809c 23afd0 4ccce6 b6ecf7";
  assert.deepEqual(radixCyan.split(" ").filter((h) => out.includes("#" + h)), []);
});

test("unused_swatches_unused", () => {
  const swatches = ["#E7D8A6", "#D8C89C", "#D6ECF5"];
  for (const h of swatches) assert.ok(Object.values(eagle.family).includes(h), h);
  assert.deepEqual(eagle.unused, ["light-gold", "sand", "light-blue"]);
  for (const m of MODES) for (const v of Object.values(vars(m))) assert.ok(!swatches.includes(v.slice(0, 7).toUpperCase()), v);
});

test("dtcg_file", () => {
  execFileSync(process.execPath, [join(here, "../build.mjs")]);
  const t = JSON.parse(readFileSync(join(here, "../dist/eagle.tokens.json"), "utf8"));
  let leaves = 0;
  const walk = (n, p) => { for (const [k, v] of Object.entries(n)) { if (k.startsWith("$")) continue;
    if (v && typeof v === "object" && "$value" in v) { leaves++; assert.equal(v.$type, "color", [...p, k].join(".")); assert.equal(v.$value.colorSpace, "srgb"); assert.equal(v.$value.components.length, 3); }
    else { assert.equal(typeof v, "object", [...p, k].join(".")); walk(v, [...p, k]); } } };
  walk(t, []);
  assert.ok(leaves > 40);
  assert.deepEqual(t.color.accent.light.$value, { colorSpace: "srgb", components: [0.9216, 0.8863, 0.7608], hex: "#ebe2c2" });
});

// brand-lint rule G's hue band; the family's named values (scripts/brand-lint.mjs FAMILY_GOLD) are the only gold, alpha ignored
const FAMILY_GOLD = ["#ebe2c2", "#6d5d2c", "#e7d8a6", "#d8c89c", "#4a4430", "#7d7352", "#b0a57c", "#fbf7e8"];
const hsl = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
  if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); let hu = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hu *= 60; if (hu < 0) hu += 360; return [hu, s, l]; };
test("no other gold: every yellow/gold/amber value (hue 35-62, saturation > 35%, as brand-lint rule G) is a family value", () => {
  for (const mode of MODES) for (const [k, v] of Object.entries(vars(mode))) {
    const x = v.slice(0, 7).toLowerCase(), [h, s, l] = hsl(x);
    if (h >= 35 && h <= 62 && s > 0.35 && l > 0.15 && l < 0.91) assert.ok(FAMILY_GOLD.includes(x), `${mode} ${k} ${v} hue ${h.toFixed(0)}`);
  }
});

test("the neutral is Radix sand 2-11 between the family page and ink, under its sand and old slate names", () => {
  for (const mode of MODES) { const n = neutral(mode), v = vars(mode), r = roles(mode);
    assert.equal(n[0], r.bg); assert.equal(n[11], r.text); assert.deepEqual(n.slice(1, 11), eagle.modes[mode].sand.slice(1, 11));
    n.forEach((x, i) => { assert.equal(v[`--eagle-sand-${i + 1}`], x); assert.equal(v[`--eagle-slate-${i + 1}`], x); });
    assert.equal(v["--ds-blue-700"], v["--ds-gray-700"]); assert.equal(v["--ds-teal-700"], v["--ds-gray-700"]);
  }
});

test("every --ds-* and --uto-color-* that eagle-ui.css reads is re-pointed by Pale gold", () => {
  const css = readFileSync(join(here, "../../eagle-ui/src/eagle-ui.css"), "utf8");
  const used = [...new Set([...css.matchAll(/var\((--(?:ds|uto-color)-(?!eagle-)[a-z0-9-]+)/g)].map((m) => m[1]))];
  for (const mode of MODES) { const v = vars(mode); assert.deepEqual(used.filter((u) => !(u in v)), [], mode); }
});

test("tokens.json color.eagle is Pale gold as eagle.mjs generates it (no drift)", () => {
  const t = JSON.parse(readFileSync(join(here, "../src/tokens.json"), "utf8")).color.eagle;
  for (const mode of MODES) {
    const r = roles(mode);
    for (const [k, x] of Object.entries(t[mode])) if ("$value" in x) assert.equal(x.$value, r[k], `${mode} ${k}`);
    assert.deepEqual(Object.values(t[mode].neutral).map((x) => x.$value), neutral(mode));
    assert.ok(!("cyan" in t[mode]), mode);
  }
});

test("every --uto-color-geist-* name tokens.css defines (bar amber) is re-pointed by Pale gold", () => {
  const css = readFileSync(join(here, "../dist/tokens.css"), "utf8");
  const names = [...new Set([...css.matchAll(/(--uto-color-geist-[a-z0-9-]+)\s*:/g)].map((m) => m[1]))].filter((n) => !/amber/.test(n));
  for (const mode of MODES) { const v = vars(mode); assert.deepEqual(names.filter((n) => !(n in v)), [], mode); }
});

test("the mark roles: pale gold over a sand-craft tone on the night tile, the same in both modes (R8)", () => {
  for (const mode of MODES) { const r = roles(mode);
    assert.equal(r["mark-light"], "#EBE2C2"); assert.equal(r["mark-deep"], "#7D7352");
    assert.ok(contrast(r["mark-light"], r["mark-tile"]) >= 3); assert.ok(contrast(r["mark-deep"], r["mark-tile"]) >= 3); assert.ok(contrast(r["mark-light"], r["mark-deep"]) >= 3);
  }
});
