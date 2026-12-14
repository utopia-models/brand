// eagle.mjs: Clear sky (src/eagle.json, Radix Colors) -> the variables every Eagle surface reads, per mode:
//   --eagle-<scale>-<1..12>   the raw Radix steps (slate, slateA, cyan, cyanA, jade, ruby, teal, violet, pink)
//   --eagle-color-<role>      the roles (bg, surface, text, accent ...) as Radix documents each step's use
//   --uto-color-<role>, --ds-*  the Utopia roles and the Geist names re-pointed at Clear sky, so a page or component already
//                               built on tokens.css + eagle-ui.css turns Clear sky by loading eagle-tokens.css after tokens.css.
// Geist (https://vercel.com/geist/colors) and Radix share one step model (component bg, hover, active, borders, solid, text), so
// Geist 100..1000 = Radix 3..12, background-100/200 = Radix 1/2. Prior art: Radix Themes accent/gray scale mapping
// (https://www.radix-ui.com/themes/docs/theme/color), Geist colour steps.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
export const eagle = JSON.parse(readFileSync(join(here, "src/eagle.json"), "utf8"));
export const MODES = ["dark", "light"];

export function roles(mode) {
  const s = eagle.modes[mode], step = (k, n) => s[k][n - 1];
  const dark = mode === "dark";
  return {
    bg: step("slate", 1), "bg-deep": dark ? step("slate", 1) : step("slate", 2),
    surface: step("slate", 2), "surface-2": step("slate", 3), "surface-hover": step("slate", 4), "surface-active": step("slate", 5),
    border: step("slate", 6), "border-strong": step("slate", 9),
    text: step("slate", 12), muted: step("slate", 11), subtle: step("slate", 11),
    // ONE official Eagle blue, cyan 9 #00a2c7, in both modes and in the logo (Tyler 12-14 ~17:35Z: "make sure that this is the
    // official blue"). Dark ink on it (6.3:1; white fails). A filled button is identified by its label, so the fill itself needs
    // no 3:1 against the page (WCAG 2.2 Understanding 1.4.11, https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast);
    // focus rings and borders still pass 3:1. Radix uses step 9 as the solid in both modes.
    accent: step("cyan", 9), "accent-hover": step("cyan", 10), "accent-ink": eagle.modes.dark.slate[0],
    "accent-text": step("cyan", 11), "accent-subtle": step("cyan", 3), "badge-text": dark ? step("cyan", 11) : step("cyan", 12),
    link: step("cyan", 11), focus: dark ? step("cyan", 8) : step("cyan", 10),
    // status colours matched to the cyan: jade (OKLCH chroma 0.115 at step 9, cyan's is 0.122) and ruby (Radix's cool red), the
    // pairing Radix gives for cool accents (https://www.radix-ui.com/colors/docs/palette-composition/composing-a-palette)
    success: step("jade", 11), warning: dark ? step("warn", 11) : step("warn", 12), error: step("ruby", 11),
    "success-solid": step("jade", 9), "error-solid": step("ruby", 9),
    // the Eagle mark #46 (#39 Horizon two-tone, engraved; Tyler 12-14 "ship 4639 engraved as the eagle logo"): the eye's two
    // blues, top to bottom, the same in both modes because the mark always sits on its own dark tile (mark-tile). Flat sizes
    // (16/32 px, mono) use the official blue, accent.
    "mark-light": eagle.modes.dark.cyan[11], "mark-deep": eagle.modes.dark.cyan[6], "mark-tile": eagle.modes.dark.slate[0],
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
  const s = eagle.modes[mode], t = roles(mode), v = {};
  for (const [k, steps] of Object.entries(s)) if (k !== "warn") steps.forEach((x, i) => { v[`--eagle-${k}-${i + 1}`] = x; });
  for (const [k, x] of Object.entries(t)) v[`--eagle-color-${k}`] = x;
  // Utopia roles (tokens.css names) on Clear sky
  Object.assign(v, {
    "--uto-color-bg": t.bg, "--uto-color-bg-deep": t["bg-deep"], "--uto-color-ink": t.text, "--uto-color-ink-2": t.muted, "--uto-color-ink-3": t.subtle,
    "--uto-color-line": s.slateA[5], "--uto-color-line-hi": s.slateA[7], "--uto-color-glass": t.bg + "b8", "--uto-color-glass-hover": s.slate[2] + "c7",
    "--uto-color-surface": s.slate[2], "--uto-color-surface-hover": s.slate[3],
    "--uto-color-accent": t.accent, "--uto-color-accent-ink": t["accent-ink"], "--uto-color-accent-text": t["accent-text"], "--uto-color-accent-hi": t["accent-hover"],
    "--uto-color-glow": s.cyanA[5], "--uto-color-link": t.link, "--uto-color-focus": t.focus,
    "--uto-color-error": t.error, "--uto-color-success": t.success, "--uto-color-warning": t.warning,
  });
  // Geist names (--ds-*): 100..1000 = Radix 3..12; amber is re-pointed at slate (a warning reads as a neutral note, as eagle-ui does) so no Eagle surface can draw gold
  v["--ds-background-100"] = s.slate[0]; v["--ds-background-200"] = s.slate[1];
  const geist = { gray: "slate", "gray-alpha": "slateA", blue: "cyan", red: "ruby", green: "jade", teal: "teal", purple: "violet", pink: "pink", amber: "slate" };
  for (const [g, r] of Object.entries(geist)) for (let n = 1; n <= 10; n++) v[`--ds-${g}-${n * 100}`] = s[r][n + 1];
  // the same Geist steps under tokens.css's own names (--uto-color-geist-*), which page CSS also reads
  for (const k of Object.keys(v)) if (k.startsWith("--ds-")) v[k.replace("--ds-", "--uto-color-geist-")] = v[k];
  return v;
}

export function css() {
  const block = (mode) => Object.entries(vars(mode)).map(([k, x]) => `  ${k}: ${x};`).join("\n") + `\n  color-scheme: ${mode};`;
  return `/* GENERATED by packages/tokens/build.mjs from src/eagle.json. Do not edit.
   Clear sky: the Eagle products palette (Radix Colors slate + cyan, https://www.radix-ui.com/colors), light and dark, 12 steps.
   Load after https://brand.utopiamodels.ai/v1/tokens.css on every Eagle surface (eagle-ui.css reads the same values as
   --uto-color-eagle-*). Dark is the default; light follows the device (prefers-color-scheme) as eagle-ui.css does, and
   <html data-theme="light|dark"> forces one. No gold: amber names point at slate. */
:root, [data-theme="dark"] {
${block("dark")}
}
@media (prefers-color-scheme: light) {
  :root:not([data-theme="dark"]) {
${block("light").replace(/^/gm, "  ")}
  }
}
[data-theme="light"] {
${block("light")}
}
`;
}
