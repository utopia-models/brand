// eagle.mjs: Pale gold, the Eagle family palette (src/eagle.json, fleet#18945) -> the variables every Eagle surface reads, per mode:
//   --eagle-<scale>-<1..12>   the raw Radix steps (sand, sandA, jade, ruby, violet, pink); sand's steps 1 and 12 are the family's
//                             page and ink, and slate/slateA stay as aliases of sand for pages written against those names
//   --eagle-color-<role>      the roles (bg, surface, text, accent ...)
//   --uto-color-<role>, --ds-*  the Utopia roles and the Geist names re-pointed, so a page or component already built on
//                               tokens.css + eagle-ui.css turns Pale gold by loading eagle-tokens.css after tokens.css.
// Geist (https://vercel.com/geist/colors) and Radix share one step model (component bg, hover, active, borders, solid, text), so
// Geist 100..1000 = Radix 3..12, background-100/200 = Radix 1/2. Prior art: Radix Themes accent/gray scale mapping
// (https://www.radix-ui.com/themes/docs/theme/color), Geist colour steps.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
export const eagle = JSON.parse(readFileSync(join(here, "src/eagle.json"), "utf8"));
export const MODES = ["dark", "light"];
const F = eagle.family;
const page = (mode) => mode === "dark" ? { bg: F.night, ink: F["night-ink"] } : { bg: F.ivory, ink: F.ink };
// the neutral scale: the family's page, Radix sand 2-11, the family's ink
export const neutral = (mode) => [page(mode).bg, ...eagle.modes[mode].sand.slice(1, 11), page(mode).ink];

export function roles(mode) {
  const s = eagle.modes[mode], step = (k, n) => s[k][n - 1], n = (i) => neutral(mode)[i - 1];
  const dark = mode === "dark";
  // gold text, small marks and focus rings: bronze on ivory, pale gold on night (R2, R8)
  const gold = dark ? F["pale-gold"] : F.bronze;
  return {
    bg: n(1), "bg-deep": dark ? n(1) : n(2),
    surface: n(2), "surface-2": n(3), "surface-hover": n(4), "surface-active": n(5),
    border: n(6), "border-strong": n(9),
    text: n(12), muted: n(11), subtle: n(11),
    // pale gold is the only accent (R1), a fill under ink in both modes; hover is the component's ink border, not a second gold
    accent: F["pale-gold"], "accent-hover": F["pale-gold"], "accent-ink": F.ink,
    "accent-text": gold, "accent-subtle": n(3), "badge-text": gold,
    link: gold, focus: gold,
    // status keeps its own colours (R3); light success is step 12 where step 11 falls short of 4.5:1 on ivory
    success: dark ? step("jade", 11) : step("jade", 12), warning: dark ? step("warn", 11) : step("warn", 12), error: step("ruby", 11),
    "success-solid": step("jade", 9), "error-solid": step("ruby", 9),
    // the Eagle mark (R8): small on a page is `mark`, large artwork `mark-large`, icons sit on `mark-tile`; mark-light and
    // mark-deep are the two tones of the mark on its tile (the deep one a sand-craft tone of the mark), the same in both modes
    mark: gold, "mark-large": F["pale-gold"], "mark-light": F["pale-gold"], "mark-deep": "#7D7352", "mark-tile": F.night,
  };
}

// WCAG 2.2 AA pairs (https://www.w3.org/TR/WCAG22/#contrast-minimum, 1.4.11 non-text 3:1)
export const PAIRS = [["text", "bg", 4.5], ["text", "surface", 4.5], ["text", "surface-2", 4.5], ["muted", "bg", 4.5], ["muted", "surface", 4.5],
  ["accent-ink", "accent", 4.5], ["accent-ink", "accent-hover", 4.5], ["accent-text", "bg", 4.5], ["accent-text", "surface", 4.5], ["link", "bg", 4.5],
  ["badge-text", "accent-subtle", 4.5], ["success", "bg", 4.5], ["warning", "bg", 4.5], ["error", "bg", 4.5],
  ["border-strong", "bg", 3], ["focus", "bg", 3], ["accent-ink", "success-solid", 4.5], ["accent-ink", "error-solid", 4.5]];
const lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; };
export const checks = (mode) => { const t = roles(mode); return PAIRS.map(([fg, bg, min]) => ({ fg, bg, ratio: contrast(t[fg], t[bg]), min, pass: contrast(t[fg], t[bg]) >= min })); };

// every variable for one mode
export function vars(mode) {
  const t = roles(mode), v = {};
  const s = { ...eagle.modes[mode], sand: neutral(mode) };
  for (const [k, steps] of Object.entries(s)) if (k !== "warn") steps.forEach((x, i) => { v[`--eagle-${k}-${i + 1}`] = x; });
  for (const [k, alias] of [["sand", "slate"], ["sandA", "slateA"]]) s[k].forEach((x, i) => { v[`--eagle-${alias}-${i + 1}`] = x; });
  for (const [k, x] of Object.entries(t)) v[`--eagle-color-${k}`] = x;
  // Utopia roles (tokens.css names) on Pale gold
  Object.assign(v, {
    "--uto-color-bg": t.bg, "--uto-color-bg-deep": t["bg-deep"], "--uto-color-ink": t.text, "--uto-color-ink-2": t.muted, "--uto-color-ink-3": t.subtle,
    "--uto-color-line": s.sandA[5], "--uto-color-line-hi": s.sandA[7], "--uto-color-glass": t.bg + "b8", "--uto-color-glass-hover": s.sand[2] + "c7",
    "--uto-color-surface": s.sand[2], "--uto-color-surface-hover": s.sand[3],
    "--uto-color-accent": t.accent, "--uto-color-accent-ink": t["accent-ink"], "--uto-color-accent-text": t["accent-text"], "--uto-color-accent-hi": t["accent-hover"],
    "--uto-color-glow": t.accent + "33", "--uto-color-link": t.link, "--uto-color-focus": t.focus,
    "--uto-color-error": t.error, "--uto-color-success": t.success, "--uto-color-warning": t.warning,
  });
  // Geist names (--ds-*): 100..1000 = Radix 3..12. There is one accent and it is a role, not a scale, so blue, teal and amber
  // point at the neutral: no Eagle surface draws a second accent through a Geist name
  v["--ds-background-100"] = s.sand[0]; v["--ds-background-200"] = s.sand[1];
  const geist = { gray: "sand", "gray-alpha": "sandA", blue: "sand", red: "ruby", green: "jade", teal: "sand", purple: "violet", pink: "pink", amber: "sand" };
  for (const [g, r] of Object.entries(geist)) for (let n = 1; n <= 10; n++) v[`--ds-${g}-${n * 100}`] = s[r][n + 1];
  // the same Geist steps under tokens.css's own names (--uto-color-geist-*), which page CSS also reads
  for (const k of Object.keys(v)) if (k.startsWith("--ds-")) v[k.replace("--ds-", "--uto-color-geist-")] = v[k];
  return v;
}

export function css() {
  const block = (mode) => Object.entries(vars(mode)).map(([k, x]) => `  ${k}: ${x};`).join("\n") + `\n  color-scheme: ${mode};`;
  return `/* GENERATED by packages/tokens/build.mjs from src/eagle.json. Do not edit.
   Pale gold: the Eagle family palette (fleet#18945). Pale gold accent, ivory and night pages, Radix sand neutrals
   (https://www.radix-ui.com/colors), light and dark, 12 steps.
   Load after https://brand.utopiamodels.ai/v1/tokens.css on every Eagle surface (eagle-ui.css reads the same values as
   --uto-color-eagle-*). Light is the default on public pages; the app follows the device (prefers-color-scheme), and
   <html data-theme="light|dark"> forces one. */
:root, [data-theme="light"] {
${block("light")}
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
${block("dark").replace(/^/gm, "  ")}
  }
}
[data-theme="dark"] {
${block("dark")}
}
`;
}
