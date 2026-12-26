#!/usr/bin/env node
/* brand-lint: the one colour gate for every repo that ships a Utopia surface (fleet-zzuz9, Tyler 12-14).
 *
 * Rule G (gold, hard fail everywhere): no yellow/gold/amber colour outside the allowlist. A colour literal (hex, 0xAARRGGBB,
 *   rgb[a], hsl[a], oklch, a bare `--x: R G B;` triple) whose hue is 35-62 deg with saturation > 35%, a named colour (gold, goldenrod, yellow, amber, khaki,
 *   orange), a Tailwind class (amber-*, yellow-*), or a reference to a gold/amber/yellow/sand token fails.
 * Rule L (literals, ratchet): every colour comes from the brand library (https://brand.utopiamodels.ai/v1/tokens.css,
 *   var(--uto-color-*)). A colour literal outside the allowlist fails when its file has more literals than the committed
 *   baseline (.brand-lint-baseline.json); a file absent from the baseline may hold none. The baseline only goes down.
 *   Prior art: ratcheting lint baselines (betterer, https://phenomnomnominal.github.io/betterer/; Stylelint
 *   color-no-hex / declaration-strict-value, https://github.com/AndyOGo/stylelint-declaration-strict-value).
 *
 * Config (.brand-lint.json at the repo root, optional): { "allow": ["glob", ...], "goldAllow": ["glob", ...], "ignore": ["glob", ...] }
 *   goldAllow = the subset of allow that may hold gold (the sand engine, the front-page preview); with it set, other allow files
 *   still fail rule G. Design-token JSON (tokens*.json, *.tokens.json) is read too.
 *   familyGoldAllow = files where the values in FAMILY_GOLD below pass rule G (#18945, exactly the family's named values:
 *   hex, 0xAARRGGBB, rgb[a] or a bare triple; alpha ignored). Every other gold in those files still fails.
 *   allow  = files that may hold colour literals and gold (only the token file and the front-page sand animation).
 *   ignore = files that are not a surface (vendored code, test fixtures, archived pages).
 *
 * SVG files: rule G only (an <img> SVG cannot read var()); their colours must be Geist neutral/blue values.
 *
 * Usage: node brand-lint.mjs [--root DIR] [--write-baseline] [--json]
 */
import fs from 'node:fs';
import path from 'node:path';

// The Eagle family's golds (#18945): pale gold, bronze, two named swatches, then the sand-craft tones of the Eagle Eye mark.
// The list lives here, not in a repo's config, so no repo can widen it.
export const FAMILY_GOLD = ['#ebe2c2', '#6d5d2c', '#e7d8a6', '#d8c89c', '#4a4430', '#7d7352', '#b0a57c', '#fbf7e8'];

const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const opt = (f, d) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : d; };
const ROOT = path.resolve(opt('--root', '.'));

const EXT = /\.(css|scss|sass|less|html?|tsx|jsx|ts|js|mjs|cjs|vue|svelte|astro|kt|kts|swift|dart|xml|svg|json)$/i;
const SKIP_DIR = /(^|\/)(node_modules|\.git|dist|build|out|\.next|\.wrangler|\.expo|coverage|vendor|\.storybook-static|storybook-static|android\/app\/build|ios\/Pods)(\/|$)/;
const DEFAULT_IGNORE = ['**/*.min.js', '**/*.min.css', '**/*.test.*', '**/*.spec.*', '**/test/**', '**/tests/**', '**/__tests__/**', '**/fixtures/**', '**/archive/**', '**/.brand-lint*', '**/brand-lint.mjs', '**/package-lock.json'];

const cfgPath = path.join(ROOT, '.brand-lint.json');
const cfg = fs.existsSync(cfgPath) ? JSON.parse(fs.readFileSync(cfgPath, 'utf8')) : {};
const allow = (cfg.allow || []).map(globRe);
// goldAllow: the files that may hold gold (only the front-page sand). When it is set, an `allow` file is free of rule L
// (literals) but still held to rule G, so a token file can never bring gold back (brand#52 re-added --uto-color-gold, 12-14).
const goldAllow = cfg.goldAllow ? cfg.goldAllow.map(globRe) : null;
const familyGoldAllow = (cfg.familyGoldAllow || []).map(globRe);
const ignore = [...DEFAULT_IGNORE, ...(cfg.ignore || [])].map(globRe);
const basePath = path.join(ROOT, '.brand-lint-baseline.json');
const baseline = fs.existsSync(basePath) ? JSON.parse(fs.readFileSync(basePath, 'utf8')) : {};

function globRe(g) {
  let re = '';
  for (let i = 0; i < g.length; i++) {
    const c = g[i];
    if (c === '*' && g[i + 1] === '*') { re += '.*'; i++; if (g[i + 1] === '/') i++; }
    else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp('^' + re + '$');
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    const rel = path.relative(ROOT, p).split(path.sep).join('/');
    if (SKIP_DIR.test(rel)) continue;
    if (e.isDirectory()) walk(p, out);
    else if (EXT.test(e.name)) out.push(rel);
  }
  return out;
}

// ---- colour maths
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s * 100, l * 100];
}
function oklchHue(c, h) { return { chroma: c, hue: h }; }
// the agreed gold band (fleet-zzuz9 acceptance): hue 35-55, saturation > 40%, lightness 35-75%; warm off-whites (241 232 218) are not gold
const isGoldBand = (h, s, l) => h >= 35 && h <= 55 && s > 40 && l >= 35 && l <= 75;
const isGoldHsl = (h, s, l) => h >= 35 && h <= 62 && s > 35 && l > 15 && l < 91; // 91: Radix orange-3 #ffefd6 (l 92) is a pale warning tint, not gold

function hexRgb(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3 || h.length === 4) h = h.slice(0, 3).split('').map((c) => c + c).join('');
  h = h.slice(0, 6);
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

const toHex = (rgb) => '#' + rgb.map((x) => x.toString(16).padStart(2, '0')).join('');

// ---- matchers (each returns [{index, text, gold, hex?}]; hex is the exact colour where the notation gives one)
const HEX = /(?<![\w&#/-])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![\w-])/g;
const ARGB = /\b0x([0-9a-fA-F]{2})([0-9a-fA-F]{6})\b/g; // Compose Color(0xFFRRGGBB)
const RGB = /\brgba?\(\s*([\d.]+%?)[\s,]+([\d.]+%?)[\s,]+([\d.]+%?)/g;
const HSL = /\bhsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%?[\s,]+([\d.]+)%?/g;
const RGB_TRIPLE = /--[\w-]+\s*:\s*(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})\s*[;}]/g; // `--orange: 235 157 42;` read as rgb(var(--orange)) (Tailwind/PostHog style)
const OKLCH = /\boklch\(\s*([\d.]+%?)\s+([\d.]+)\s+([\d.]+)/g;
const NAMED_GOLD = /(?<![\w$.-])(gold|goldenrod|darkgoldenrod|palegoldenrod|lightgoldenrodyellow|yellow|yellowgreen|greenyellow|amber|khaki|darkkhaki|orange|darkorange)(?![\w-])/gi;
const TW_GOLD = /(?<![\w-])(?:[a-z]+:)*(?:bg|text|border|ring|from|via|to|fill|stroke|outline|decoration|shadow|accent|caret|divide|placeholder)-(?:amber|yellow|orange)-\d{2,3}\b/g;
const TOKEN_GOLD = /--[\w-]*(gold|amber|yellow)[\w-]*|--[\w-]*sand-(lit|spark)[\w-]*/gi;

// line number by binary search over the newline offsets (one pass per file): a 1.7 MB single-file Worker with 7,000 colours
// took minutes with a scan from 0 per hit
const nlCache = new Map();
function lineOf(src, idx) {
  let nl = nlCache.get(src);
  if (!nl) { nl = []; for (let i = src.indexOf('\n'); i >= 0; i = src.indexOf('\n', i + 1)) nl.push(i); nlCache.clear(); nlCache.set(src, nl); }
  let lo = 0, hi = nl.length; while (lo < hi) { const m = (lo + hi) >> 1; if (nl[m] < idx) lo = m + 1; else hi = m; } return lo + 1;
}

function scan(src, file) {
  const hits = [];
  const isCode = /\.(tsx|jsx|ts|js|mjs|cjs|vue|svelte|astro|kt|kts|swift|dart)$/i.test(file);
  const lines = src.split('\n');
  const skipCache = new Map(); // one regex pass per line, not per colour (a minified line can hold thousands)
  const skipLine = (idx) => { const n = lineOf(src, idx); if (!skipCache.has(n)) skipCache.set(n, skipLineAt(n)); return skipCache.get(n); };
  const skipLineAt = (n) => {
    const ln = lines[n - 1] || '';
    return /brand-lint:\s*ignore-line/.test(ln) || /\b(href|xlink:href|src)=["']#/.test(ln) && !/(style|fill|stroke|color)=/.test(ln) || /url\(#/.test(ln) && !/#[0-9a-f]{6}/i.test(ln.replace(/url\(#[^)]*\)/g, ''));
  };
  for (const m of src.matchAll(HEX)) {
    if (skipLine(m.index)) continue;
    // in code, a bare #abc outside a string/style is rarely a colour: require it to sit in quotes or a template/style context
    // an issue reference (#7517, #123) is not a colour: an all-digit 3/4-digit "hex" counts only as a repdigit gray (#000, #333)
    if (/^\d{3,4}$/.test(m[1]) && !/^(\d)\1+$/.test(m[1])) continue;
    if (isCode && m[1].length <= 4) { const pre = src.slice(Math.max(0, m.index - 2), m.index); if (!/['"`:(\s,]$/.test(pre)) continue; }
    const [r, g, b] = hexRgb(m[1]);
    const [h, s, l] = rgbToHsl(r, g, b);
    hits.push({ index: m.index, text: m[0], gold: isGoldHsl(h, s, l), hex: toHex([r, g, b]) });
  }
  for (const m of src.matchAll(ARGB)) {
    if (!/Color\(\s*$/.test(src.slice(Math.max(0, m.index - 10), m.index))) continue;
    const [r, g, b] = hexRgb(m[2]); const [h, s, l] = rgbToHsl(r, g, b);
    hits.push({ index: m.index, text: m[0], gold: isGoldHsl(h, s, l), hex: toHex([r, g, b]) });
  }
  for (const m of src.matchAll(RGB)) {
    const v = [m[1], m[2], m[3]].map((x) => x.endsWith('%') ? parseFloat(x) * 2.55 : parseFloat(x));
    const [h, s, l] = rgbToHsl(...v);
    hits.push({ index: m.index, text: m[0], gold: isGoldHsl(h, s, l), hex: toHex(v) });
  }
  for (const m of src.matchAll(RGB_TRIPLE)) {
    const v = [+m[1], +m[2], +m[3]]; if (v.some((x) => x > 255)) continue;
    const [h, s, l] = rgbToHsl(...v);
    if (isGoldBand(h, s, l)) hits.push({ index: m.index, text: m[0], gold: true, named: true, hex: toHex(v) }); // rule G only, agreed band (UTO-19958)
  }
  for (const m of src.matchAll(HSL)) {
    hits.push({ index: m.index, text: m[0], gold: isGoldHsl(parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3])) });
  }
  for (const m of src.matchAll(OKLCH)) {
    const c = parseFloat(m[2]), h = parseFloat(m[3]);
    hits.push({ index: m.index, text: m[0], gold: c > 0.06 && h >= 60 && h <= 110 });
  }
  for (const m of src.matchAll(TW_GOLD)) hits.push({ index: m.index, text: m[0], gold: true, named: true });
  for (const m of src.matchAll(TOKEN_GOLD)) {
    if (/--uto-color-(warning)/.test(m[0])) continue;
    hits.push({ index: m.index, text: m[0], gold: true, named: true });
  }
  // named colours count only where they are a colour value: CSS declarations, style props, Compose Color.Yellow
  for (const m of src.matchAll(NAMED_GOLD)) {
    const before = src.slice(Math.max(0, m.index - 40), m.index);
    // a colour value: `color: gold`, `border:1px solid gold` (CSS, no quote or tag between) or `color="gold"`/`color: 'gold'` (attr/JS);
    // a word in text after a tag (`fill="#ededed">Gold tables`, the medallion layer) is not a colour
    const ctx = /(color|background|bg|fill|stroke|border|outline|shadow|accent|caret|stop-color|tint)[\w-]*\s*:\s*[^;\n{}<>"'`]*$/i.test(before) || /(color|background|bg|fill|stroke|border|outline|shadow|accent|caret|stop-color|tint)[\w-]*["']?\s*[:=]\s*["'`]\s*$/i.test(before) || /Color\.$/.test(before);
    if (!ctx) continue;
    if (skipLine(m.index)) continue;
    hits.push({ index: m.index, text: m[0], gold: true, named: true });
  }
  return hits.map((h) => ({ ...h, line: lineOf(src, h.index) }));
}

const files = walk(ROOT).filter((f) => !ignore.some((re) => re.test(f)));
const goldHits = [];
const counts = {};
for (const f of files) {
  const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
  if (src.length > 2_000_000) continue;
  const allowed = allow.some((re) => re.test(f));
  if (allowed && (!goldAllow || goldAllow.some((re) => re.test(f)))) continue;
  if (/\.json$/i.test(f) && !allowed && !/(^|\/)tokens[\w.-]*\.json$|\.tokens\.json$/i.test(f)) continue; // JSON: design-token files only
  let hits = scan(src, f);
  // a family gold in a listed file is not gold; it is still a literal for rule L
  if (familyGoldAllow.some((re) => re.test(f))) hits = hits.map((h) => (FAMILY_GOLD.includes(h.hex) ? { ...h, gold: false } : h));
  if (allowed) { for (const h of hits) if (h.gold) goldHits.push({ file: f, line: h.line, text: h.text }); continue; }
  for (const h of hits) if (h.gold) goldHits.push({ file: f, line: h.line, text: h.text });
  // an SVG served as <img> cannot read CSS variables: rule G (gold) applies, rule L (literals) does not
  const lit = /\.(svg|json)$/i.test(f) ? 0 : hits.filter((h) => !h.named).length; // SVG and token JSON: rule G only
  if (lit) counts[f] = lit;
}

if (flag('--write-baseline')) {
  const sorted = Object.fromEntries(Object.entries(counts).sort());
  fs.writeFileSync(basePath, JSON.stringify(sorted, null, 2) + '\n');
}

const grown = Object.entries(counts).filter(([f, n]) => n > (baseline[f] || 0)).map(([f, n]) => ({ file: f, now: n, baseline: baseline[f] || 0 }));
const total = Object.values(counts).reduce((a, b) => a + b, 0);

if (flag('--json')) {
  console.log(JSON.stringify({ gold: goldHits, grown, literals: total, files: Object.keys(counts).length }, null, 2));
} else {
  for (const g of goldHits) console.log(`::error file=${g.file},line=${g.line}::brand-lint G: gold/yellow/amber colour "${g.text}" (only the front-page sand animation may hold gold; use var(--uto-color-*) from https://brand.utopiamodels.ai/v1/tokens.css)`);
  for (const g of grown) console.log(`::error file=${g.file}::brand-lint L: ${g.now} colour literals (baseline ${g.baseline}); take colours from var(--uto-color-*) in https://brand.utopiamodels.ai/v1/tokens.css, never a local hex or a local colour variable`);
  console.log(`brand-lint: gold ${goldHits.length} | literal files over baseline ${grown.length} | colour literals left ${total} in ${Object.keys(counts).length} files (baseline goes only down)`);
}
process.exitCode = goldHits.length || grown.length ? 1 : 0; // exitCode, not exit(): exit() cuts piped stdout at 64 KB
