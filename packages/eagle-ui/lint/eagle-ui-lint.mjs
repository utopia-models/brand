#!/usr/bin/env node
// eagle-ui-lint: Eagle surfaces import Eagle UI components instead of hand-styling (prior art: Atlassian's design-system ESLint
// plugin, "ensure-design-token-usage" and "no-unsafe-design-token-usage", https://atlassian.design/components/eslint-plugin-design-system).
//
//   eagle-ui-lint                 lint the files named in ./eagle-ui.lint.json { "include": ["path/file.tsx", "dir/"], "bannedImports": ["@/theme"] }
//   eagle-ui-lint a.tsx b.html    lint these files
//   eagle-ui-lint --self          lint this package (the CSS and components hold no colour literal)
//
// Rules (a line ending in the comment `eagle-ui-lint: allow <reason>` is skipped):
//   EUI001 colour literal in code or markup (#hex, rgb(), hsl()) : take it from a component or the theme
//   EUI002 a colour style key (color, backgroundColor, border*Color, tintColor ...) set by hand in a screen : use a component
//   EUI003 import of a local palette (bannedImports, e.g. "@/theme") : import @utopia-models/eagle-ui instead
//   EUI004 a covered script file that never imports @utopia-models/eagle-ui
//   EUI005 an HTML page that does not load eagle-ui.css, or styles colour inline
// The include list is a ratchet: a file joins it when it moves onto Eagle UI and never leaves.
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HEX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/;
const QUOTED_COLOUR = /(["'`])\s*(#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})|rgba?\(|hsla?\()[^"'`]*\1/;
const COLOUR_KEY = /\b(color|backgroundColor|borderColor|border(?:Top|Bottom|Left|Right)Color|tintColor|placeholderTextColor|shadowColor|progressBackgroundColor|textDecorationColor)\s*:(?!\s*\[?\s*theme\.)/;
const ALLOW = /eagle-ui-lint:\s*allow\b/;
const SCRIPT = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs"]);

export function lintText(file, text, opts = {}) {
  const ext = extname(file), out = [], lines = text.split("\n");
  const banned = opts.bannedImports ?? ["@/theme"];
  const add = (i, rule, msg) => out.push({ file, line: i + 1, rule, msg });
  if (SCRIPT.has(ext)) {
    lines.forEach((l, i) => {
      if (ALLOW.test(l)) return;
      if (QUOTED_COLOUR.test(l)) add(i, "EUI001", "colour literal; take it from an Eagle UI component or theme");
      if (!opts.self && COLOUR_KEY.test(l)) add(i, "EUI002", "colour set by hand; use an Eagle UI component (Badge, Body, Muted, Card ...)");
      for (const b of banned) if (new RegExp(`from\\s+["']${b.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}["']`).test(l)) add(i, "EUI003", `import from ${b}; import @utopia-models/eagle-ui instead`);
    });
    if (!opts.self && !/from\s+["']@utopia-models\/eagle-ui(\/[a-z]+)?["']/.test(text)) add(0, "EUI004", "never imports @utopia-models/eagle-ui");
  } else if (ext === ".css") {
    const bare = text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
    bare.split("\n").forEach((l, i) => { if (!ALLOW.test(lines[i]) && (HEX.test(l) || /\b(rgba?|hsla?)\(/.test(l))) add(i, "EUI001", "colour literal in CSS; use var(--ds-*) / var(--eui-*)"); });
  } else if (ext === ".html") {
    if (!/eagle-ui(\.min)?\.css/.test(text)) add(0, "EUI005", "page does not load eagle-ui.css");
    const styleBlocks = [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)];
    for (const m of styleBlocks) {
      const start = text.slice(0, m.index).split("\n").length - 1;
      m[1].split("\n").forEach((l, k) => { if (!ALLOW.test(l) && (HEX.test(l) || /\b(rgba?|hsla?)\(/.test(l))) add(start + k, "EUI005", "colour in a <style> block; use a component"); });
    }
    lines.forEach((l, i) => { if (!ALLOW.test(l) && /style="[^"]*(color|background)[^"]*"/i.test(l)) add(i, "EUI005", "inline colour style; use a component"); });
  }
  return out;
}

function expand(p) {
  if (!existsSync(p)) return [];
  if (statSync(p).isDirectory()) return readdirSync(p).flatMap((n) => (n === "node_modules" || n.startsWith(".") ? [] : expand(join(p, n))));
  return SCRIPT.has(extname(p)) || [".css", ".html"].includes(extname(p)) ? [p] : [];
}

export function lintFiles(paths, opts = {}) {
  return paths.flatMap(expand).filter((f) => !/\.(test|d)\.[a-z]+$/.test(f)).flatMap((f) => lintText(f, readFileSync(f, "utf8"), opts));
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("eagle-ui-lint")) {
  const args = process.argv.slice(2);
  let files = args.filter((a) => !a.startsWith("--")), opts = {};
  if (args.includes("--self")) {
    const root = join(dirname(fileURLToPath(import.meta.url)), "..", "src");
    files = [join(root, "eagle-ui.css"), join(root, "react"), join(root, "native")];
    opts = { self: true, bannedImports: [] };
  } else if (!files.length) {
    const cfgPath = args.find((a) => a.startsWith("--config="))?.slice(9) ?? "eagle-ui.lint.json";
    if (!existsSync(cfgPath)) { console.error(`eagle-ui-lint: no files given and no ${cfgPath}`); process.exit(2); }
    const cfg = JSON.parse(readFileSync(cfgPath, "utf8"));
    files = cfg.include ?? [];
    opts = { bannedImports: cfg.bannedImports };
    const missing = files.filter((f) => !existsSync(f));
    if (missing.length) { console.error(`eagle-ui-lint: listed but missing: ${missing.join(", ")}`); process.exit(2); }
  }
  const found = lintFiles(files, opts);
  for (const f of found) console.log(`${f.file}:${f.line}: ${f.rule} ${f.msg}`);
  console.log(`eagle-ui-lint: ${found.length ? found.length + " problem(s)" : "ok"} in ${files.length} path(s)`);
  process.exit(found.length ? 1 : 0);
}
