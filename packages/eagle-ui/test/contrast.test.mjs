// WCAG 2 AA on what /eagle-ui/ paints (fleet#19180): every badge and note tone, both themes, on the page and surface colours;
// the palette table's cells paint their own theme; a failing gold/page pair is shown as a swatch, never as unreadable text.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MODES, roles, neutral, contrast } from "../../tokens/eagle.mjs";
import { aaSample } from "../../../pages/eagle-ui/brand/sheet.js";
import { FilterButton } from "../src/react/index.js";
const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const read = (p) => readFileSync(join(root, p), "utf8");
const css = read("packages/eagle-ui/src/eagle-ui.css");

// --eui-<alias> per mode, from the sheet's own [data-theme] blocks (the first :root block is dark)
function aliases(mode) {
  const block = mode === "dark" ? css.slice(css.indexOf(":root, .eui, .eui-root {"), css.indexOf("@media (prefers-color-scheme: light)"))
    : css.slice(css.indexOf(':root[data-theme="light"]'), css.indexOf(':root[data-theme="dark"]'));
  const r = roles(mode), n = neutral(mode), out = {};
  for (const [, name, role] of block.matchAll(new RegExp(`(--eui-[a-z0-9-]+): var\\(--uto-color-eagle-${mode}-([a-z0-9-]+)\\)`, "g")))
    out[name] = role.startsWith("neutral-") ? n[role.slice(8) - 1] : r[role];
  return out;
}
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => "#" + c.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
// var(--eui-x) | color-mix(in srgb, var(--eui-x) P%, transparent|var(--eui-y)) | transparent, painted over `under`
function paint(value, v, under) {
  if (value === "transparent") return under;
  const mix = value.match(/^color-mix\(in srgb, var\((--[a-z0-9-]+)\) (\d+)%, (transparent|var\((--[a-z0-9-]+)\))\)$/);
  if (mix) { const a = rgb(v[mix[1]]), b = rgb(mix[4] ? v[mix[4]] : under), p = mix[2] / 100; return hex(a.map((x, i) => x * p + b[i] * (1 - p))); }
  const one = value.match(/^var\((--[a-z0-9-]+)\)$/);
  assert.ok(one && v[one[1]], `cannot read colour ${value}`);
  return v[one[1]];
}
const rules = [...css.matchAll(/^\.(eui-(?:badge|note)--[a-z]+) \{ ([^}]*)\}/gm)].map(([, name, body]) => {
  const prop = (p) => body.match(new RegExp(`(?:^|; )${p}: ([^;]+)`))?.[1].trim();
  return { name, bg: prop("background") ?? "transparent", fg: prop("color") };
}).filter((r) => r.fg); // --mono changes only the font

for (const mode of MODES) test(`badge and note text is AA on page and surface, ${mode}`, () => {
  const v = aliases(mode), low = [];
  assert.ok(rules.length >= 9, "the badge and note rules were found");
  for (const rule of rules) for (const page of ["--eui-bg", "--eui-surface"]) {
    const bg = paint(rule.bg, v, v[page]), ratio = contrast(paint(rule.fg, v, bg), bg);
    if (ratio < 4.5) low.push(`${rule.name} on ${page}: ${ratio}`);
  }
  assert.deepEqual(low, []);
});

test("a palette table cell paints its own theme's page and ink", () => {
  assert.match(read("pages/eagle-ui/brand/sheet.css"), /\.bs table\.aa td\.eui\[data-theme\] \{[^}]*background: var\(--eui-bg\)[^}]*color: var\(--eui-ink\)/);
});

test("a gold pair under 4.5:1 is a swatch with no text; a passing pair keeps its Aa", () => {
  assert.doesNotMatch(aaSample(1.21, "#EBE2C2", "#FAF7F0"), />[^<]*[A-Za-z][^<]*</);
  assert.match(aaSample(1.21, "#EBE2C2", "#FAF7F0"), /background:#FAF7F0.*background:#EBE2C2/);
  assert.match(aaSample(12.5, "#EBE2C2", "#0E0E10"), />Aa</);
});

test("a filter button's truncated summary keeps the full text as its title", () => {
  const span = FilterButton({ summary: "Startups, Cold apps", count: 3 }).props.children[1];
  assert.equal(span.props.title, "Startups, Cold apps");
  assert.match(read("packages/eagle-ui/docs/examples.js"), /eui-filter-btn__summary" title="Startups, Cold apps"/);
});
