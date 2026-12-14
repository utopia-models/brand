// Eagle family mark, final round 3 (fleet-lu335, UTO-19728): concept c05 "Akhet eye" (Utopia's Akhet, two pyramids with the sun
// between, the sun an eagle's eye), drawn on a keyline grid and built into the Eagle family: Eagle Eye (base), Eagle Live, Agent Eagle,
// Resource kit, each the same mark plus ONE badge. Two weights: Flat (base) and Bold (second option).
// Palette "Clear sky" = Radix Colors slate + cyan (+ red for the live dot), read from the package, so this file holds no colour
// literals (brand-lint rule L) and no gold (rule G).
// usage: node gen-final.mjs <tools dir> <repo root>
//   tools dir = a folder with `npm i fontkit@2 sharp@0.33 @radix-ui/colors@3 geist@1` (Geist SemiBold for the wordmark outlines)
// Output: pages/eagle-ui/final/{marks.json, <weight>-<member>/*.svg|png} and packages/eagle-ui/logo/final/<weight>-<member>-*.svg
// The run FAILS (throws) when a mark breaks the rules checked below: R-07 (pyramids whole) and the round-3 alignment rules.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const [toolsDir, root] = process.argv.slice(2);
const req = createRequire(path.resolve(toolsDir, 'node_modules', 'x.js'));
const R = req('@radix-ui/colors'), fontkit = req('fontkit'), sharp = req('sharp');
const font = fontkit.openSync(path.resolve(toolsDir, 'node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.ttf'));
const c = (name, step, dark = false) => R[name + (dark ? 'Dark' : '')][name + step];
// Clear sky (pages/eagle-ui/explore/palettes.json id "cyan")
const K = {
  dark: { bg: c('slate', 1, true), surface: c('slate', 2, true), text: c('slate', 12, true), muted: c('slate', 11, true), accent: c('cyan', 9, true), accentText: c('cyan', 11, true), hi: c('cyan', 12, true), subtle: c('cyan', 3, true), live: c('red', 9, true) },
  light: { bg: c('slate', 1), surface: c('slate', 2), text: c('slate', 12), muted: c('slate', 11), accent: c('cyan', 9), accentText: c('cyan', 11), hi: c('cyan', 12), subtle: c('cyan', 3), live: c('red', 9) },
};
const f = (n) => Math.round(n * 100) / 100;
const P = (p) => `${f(p[0])} ${f(p[1])}`;

// ---------- the keyline grid ----------
// Material Design product icon keylines (https://m3.material.io/styles/icons/designing-icons): the 64-unit box is Material's 192 dp
// grid divided by 3. Live area 8..56 (Material's 144 dp square keyline); one mirror axis x = 32; one shared baseline; every gap
// between shapes (pyramid to pyramid at the base, sun to each pyramid) is the same GAP; the composition is centred vertically.
const GRID = { name: 'Material Design product icon keylines', link: 'https://m3.material.io/styles/icons/designing-icons',
  spec: '64-unit box = Material 192 dp grid / 3; live area 8 to 56 (the 144 dp square keyline); mirror axis x = 32; both pyramids on one baseline; every gap 4 units (pyramid to pyramid at the base, sun to each pyramid); composition centred vertically' };
const AX = 32, GAP = 4, LIVE = [8, 56];

// ---------- geometry helpers ----------
const circ = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
function cross(a, b, s, R) { // both points where the line a->b crosses circle (s, R) (only for the brow slice inside the sun)
  const d = [b[0] - a[0], b[1] - a[1]], m = [a[0] - s[0], a[1] - s[1]];
  const A = d[0] ** 2 + d[1] ** 2, B = 2 * (m[0] * d[0] + m[1] * d[1]), C = m[0] ** 2 + m[1] ** 2 - R * R, q = Math.sqrt(B * B - 4 * A * C);
  return [(-B - q) / (2 * A), (-B + q) / (2 * A)].map((t) => [a[0] + t * d[0], a[1] + t * d[1]]);
}
function browDisk(s, r, a, b) { const [pa, pb] = cross(a, b, s, r); return `M${P(pa)}L${P(pb)}A${f(r)} ${f(r)} 0 1 1 ${P(pa)}Z`; }
function segDist(p, a, b) { const d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))); return Math.hypot(p[0] - a[0] - t * d[0], p[1] - a[1] - t * d[1]); }
function inTri(p, [a, b, c]) { const s = (u, v, w) => (u[0] - w[0]) * (v[1] - w[1]) - (v[0] - w[0]) * (u[1] - w[1]); const d1 = s(p, a, b), d2 = s(p, b, c), d3 = s(p, c, a); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); }
const triD = (t) => `M${P(t[0])}L${P(t[1])}L${P(t[2])}Z`;
const triClear = (p, t, r) => (inTri(p, t) ? -1 : Math.min(...t.map((q, i) => segDist(p, q, t[(i + 1) % 3])))) - r;

// The skeleton: two whole, mirrored pyramids on one baseline with GAP between them at the base; the sun on the axis, lowered until its
// clearance to each pyramid is exactly GAP; then the whole composition is centred vertically in the live area.
function skeleton(halfBase, height, r) {
  const ax = AX - GAP / 2 - halfBase, base = 50;
  const L = [[ax - halfBase, base], [ax, base - height], [ax + halfBase, base]];
  const clear = (y) => triClear([AX, y], L, r);
  let lo = base - height - 40, hi = base; // clearance falls as the sun comes down into the gap
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (clear(m) > GAP) lo = m; else hi = m; }
  const dy = (LIVE[0] + LIVE[1]) / 2 - ((lo - r) + base) / 2, sh = ([x, y]) => [x, y + dy];
  const Lp = L.map(sh), Rp = Lp.map(([x, y]) => [2 * AX - x, y]).reverse();
  return { L: Lp, R: Rp, s: [AX, lo + dy], r };
}

// ---------- the two weights ----------
const WEIGHTS = [
  { id: 'flat', name: 'Flat Akhet', say: 'Ship Flat', base: true,
    what: 'The base: two whole pyramids on one baseline, mirrored on the centre axis; the sun sits on that axis in the gap between the peaks, the same 4-unit gap from each pyramid as the pyramids are from each other. An almond eye under a straight falcon brow, pupil forward.',
    build: () => { const k = skeleton(11, 26, 9), { s, r } = k, q = (x, y) => P([s[0] + x * r / 12, s[1] + y * r / 12]);
      return { ...k, parts: [
        { role: 'sun', d: circ(...s, r) + `M${q(-9.5, -1.5)}L${q(9.5, -4)}C${q(9, 3)} ${q(5, 6.5)} ${q(0, 6.5)}C${q(-5, 6.5)} ${q(-9, 3.5)} ${q(-9.5, -1.5)}Z` },
        { role: 'pupil', d: circ(s[0] + 2 * r / 12, s[1] + r / 12, 2.8 * r / 12), inner: [s[0] + 2 * r / 12, s[1] + r / 12, 2.8 * r / 12] }] }; } },
  { id: 'bold', name: 'Bold Akhet', say: 'Ship Bold',
    what: 'The second option on the same grid: wider, heavier pyramids and a bigger sun with its top sliced flat into a falcon brow and one round pupil set forward. Same axis, same baseline, same 4-unit gaps.',
    build: () => { const k = skeleton(12, 26, 11), { s, r } = k, z = r / 13, at = (x, y) => [s[0] + x * z, s[1] + y * z];
      return { ...k, parts: [{ role: 'sun', d: browDisk(s, r, at(-14, -6.5), at(14, -10.5)) + circ(...at(4, 1.5), 5 * z), inner: [...at(4, 1.5), 5 * z] }] }; } },
];

// ---------- the family: the same mark plus ONE badge in the top-right corner (explore round 2 family system) ----------
const BADGE = { c: [53, 11], r: 7 };
const MEMBERS = [
  { id: 'eye', name: 'Eagle Eye', badge: 'none (the base mark)', parts: () => [] },
  { id: 'live', name: 'Eagle Live', badge: 'live dot (red, as on a live stream)', parts: () => [{ role: 'live', d: circ(...BADGE.c, BADGE.r) }] },
  { id: 'agent', name: 'Agent Eagle', badge: 'prompt badge (a > and _ cut from a white disk)', parts: () => { const [x, y] = BADGE.c;
    return [{ role: 'badge', d: circ(x, y, BADGE.r) + `M${x - 4} ${y - 3.2}L${x - 0.6} ${y}L${x - 4} ${y + 3.2}L${x - 4} ${y + 1.4}L${x - 2.5} ${y}L${x - 4} ${y - 1.4}Z` + `M${x + 0.2} ${y + 2}h4v1.4h-4Z` }]; } },
  { id: 'kit', name: 'Resource kit', badge: 'stack badge (three stacked sheets cut from a cyan disk)', parts: () => { const [x, y] = BADGE.c;
    return [{ role: 'kit', d: circ(x, y, BADGE.r) + [-3, 0, 3].map((o) => `M${x - 3.6} ${y + o - 0.8}h7.2v1.6h-7.2Z`).join('') }]; } },
];

// ---------- the checks (round 3; R-07 still applies) ----------
function check(id, g, extra) {
  const err = (m) => { throw new Error(`mark ${id}: ${m}`); };
  for (const t of [g.L, g.R]) if (!/^M[-\d. ]+L[-\d. ]+L[-\d. ]+Z$/.test(triD(t))) err('R-07: a pyramid is not a whole triangle');
  const ys = [g.L[0][1], g.L[2][1], g.R[0][1], g.R[2][1]]; if (Math.max(...ys) - Math.min(...ys) > 0.01) err('pyramids are not on one baseline');
  for (const [x, y] of g.L) if (!g.R.some(([u, v]) => Math.hypot(2 * AX - x - u, y - v) <= 0.5)) err('pyramids are not mirror images within 0.5');
  if (Math.abs(g.s[0] - AX) > 0.5) err('the sun is off the centre axis');
  const cl = triClear(g.s, g.L, g.r), cr = triClear(g.s, g.R, g.r), baseGap = g.R[0][0] - g.L[2][0];
  if (Math.abs(cl - cr) > 0.5) err(`sun clearances differ: ${f(cl)} vs ${f(cr)}`);
  if (Math.abs(cl - baseGap) > 0.5) err(`gaps are not consistent: sun ${f(cl)}, base ${f(baseGap)}`);
  if (cl < GAP - 0.5) err('R-07: the eye is too close to a pyramid');
  for (const p of g.parts) if (p.inner && Math.hypot(p.inner[0] - g.s[0], p.inner[1] - g.s[1]) + p.inner[2] > g.r) err('an eye part leaves the eye');
  const top = g.s[1] - g.r, bot = g.L[0][1]; if (Math.abs((top + bot) / 2 - 32) > 0.5) err('composition is not centred vertically');
  if (extra.length) { // a badge must not touch, cover or alter a pyramid or the sun
    const bc = Math.min(triClear(BADGE.c, g.L, BADGE.r), triClear(BADGE.c, g.R, BADGE.r), Math.hypot(BADGE.c[0] - g.s[0], BADGE.c[1] - g.s[1]) - g.r - BADGE.r);
    if (bc < 2) err(`the badge comes within ${f(bc)} of the mark`);
  }
}

const colour = (role, m) => ({ peaks: K[m].text, sun: K[m].accent, pupil: K[m].hi, live: K[m].live, badge: K[m].text, kit: K[m].accentText })[role];
function build(w, mem) { const g = w.build(), extra = mem.parts(); check(`${w.id}-${mem.id}`, g, extra); return { g, extra }; }
function glyph(w, mem, m) { const { g, extra } = build(w, mem);
  return `<path fill="${colour('peaks', m)}" d="${triD(g.L)}${triD(g.R)}"/>` + [...g.parts, ...extra].map((p) => `<path fill="${colour(p.role, m)}" fill-rule="evenodd" d="${p.d}"/>`).join(''); }
const tileSvg = (w, mem) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${K.dark.bg}"/>${glyph(w, mem, 'dark')}</svg>`;
const monoSvg = (w, mem) => { const { g, extra } = build(w, mem); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="${triD(g.L)}${triD(g.R)}${[...g.parts, ...extra].map((p) => p.d).join('')}"/></svg>`; };

// ---------- favicon 16: hand-drawn on the pixel grid ----------
// Pyramids drawn whole (apex, then one run per row that only widens), mirrored about the centre (col x <-> 15 - x); the eye is a
// hand-drawn sprite centred on the same axis; the badge is a 3x3 sprite top right. Key: ' ' nothing, '.' tile (a cut), W ink,
// C cyan, H cyan 12, R red, K cyan 11.
const PIX = {
  flat: { apex: [7, 3], halves: [0, 1, 1, 2, 2, 3, 3], eye: [1, 5, [' CCCC ', 'CCCCCC', 'C....C', 'CC.HCC', 'CCCCCC', ' CCCC ']] },
  bold: { apex: [7, 3], halves: [0, 1, 1, 2, 2, 3, 3], eye: [1, 4, [' CCCCCC ', 'CCCCCCCC', 'CCCC..CC', 'CCCC..CC', 'CCCCCCCC', ' CCCCCC ', '  CCCC  ']] },
};
const BADGE16 = { eye: null, live: ['RRR', 'RRR', 'RRR'], agent: ['WWW', 'W.W', 'WWW'], kit: ['KKK', '   ', 'KKK'] }, BADGE16_AT = [2, 13];
const CORNERS = [[0, 0], [0, 1], [0, 14], [0, 15], [1, 0], [1, 15], [14, 0], [14, 15], [15, 0], [15, 1], [15, 14], [15, 15]];
function grid16(w, mem) {
  const id = `${w.id}-${mem.id} 16 px`, sp = PIX[w.id], g = Array.from({ length: 16 }, () => Array(16).fill('.')), own = Array.from({ length: 16 }, () => Array(16).fill(''));
  for (const [y, x] of CORNERS) g[y][x] = ' ';
  const put = (y, x, ch, who) => { if (g[y]?.[x] !== '.' || own[y][x]) throw new Error(`mark ${id}: ${who} at row ${y} col ${x} lands on something`); g[y][x] = ch; own[y][x] = who; };
  const sprite = ([y0, x0, rows], who) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== ' ') put(y0 + j, x0 + i, ch, who); }));
  const [ay, ax] = sp.apex;
  sp.halves.forEach((h, j) => { for (let d = -h; d <= h; d++) { put(ay + j, ax + d, 'W', 'pL'); put(ay + j, 15 - ax + d, 'W', 'pR'); } });
  sprite(sp.eye, 'eye'); if (BADGE16[mem.id]) sprite([...BADGE16_AT, BADGE16[mem.id]], 'badge');
  const cells = (who) => own.flatMap((r, y) => r.flatMap((o, x) => (o === who ? [[y, x]] : [])));
  const err = (m) => { throw new Error(`mark ${id}: ${m}`); };
  for (const p of ['pL', 'pR']) { let last = -1; for (let y = 0; y < 16; y++) { const xs = cells(p).filter((q) => q[0] === y).map((q) => q[1]);
    if (!xs.length) continue; if (Math.max(...xs) - Math.min(...xs) + 1 !== xs.length || xs.length < last) err(`R-07: pyramid ${p} is not whole at row ${y}`); last = xs.length; } }
  const L = cells('pL'), Rr = cells('pR'), E = cells('eye');
  if (Math.max(...L.map((q) => q[0])) !== Math.max(...Rr.map((q) => q[0]))) err('pyramids are not on one baseline');
  if (!L.every(([y, x]) => own[y][15 - x] === 'pR')) err('pyramids are not mirror images');
  if (!E.every(([y, x]) => own[y][15 - x] === 'eye')) err('the eye outline is not centred on the axis');
  const gap = (A, B) => Math.min(...A.flatMap(([y, x]) => B.map(([v, u]) => Math.max(Math.abs(y - v), Math.abs(x - u)))));
  if (gap(E, L) !== gap(E, Rr) || gap(E, L) < 2) err(`eye clearances ${gap(E, L)} / ${gap(E, Rr)} (need equal, at least one clear pixel)`);
  const B = cells('badge'); if (B.length && gap(B, [...L, ...Rr, ...E]) < 2) err('the badge touches the mark');
  return g.map((r) => r.join(''));
}
function fav16Svg(w, mem) {
  const col = { '.': K.dark.bg, W: K.dark.text, C: K.dark.accent, H: K.dark.hi, R: K.dark.live, K: K.dark.accentText }; let rects = '';
  grid16(w, mem).forEach((row, y) => { for (let x = 0; x < 16;) { let e = x; while (e < 16 && row[e] === row[x]) e++; if (row[x] !== ' ') rects += `<rect x="${x}" y="${y}" width="${e - x}" height="1" fill="${col[row[x]]}"/>`; x = e; } });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">${rects}</svg>`;
}

// ---------- wordmark lockups (Geist SemiBold outlines, tracking -0.02em; Linear mark + sentence-case wordmark) ----------
function word(text, size) {
  const run = font.layout(text), s = size / font.unitsPerEm; let x = 0, d = '';
  run.glyphs.forEach((g, i) => { d += g.path.scale(s, -s).translate(x, 0).toSVG(); x += run.positions[i].xAdvance * s - 0.02 * size; });
  return { d, w: x + 0.02 * size };
}
function lockup(w, mem, m) {
  const H = 40, mark = 32, size = 22, gap = 10, wd = word(mem.name, size), base = H / 2 + size * 0.36, W = Math.ceil(mark + gap + wd.w + 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><g transform="translate(0 ${(H - mark) / 2}) scale(${mark / 64})">${glyph(w, mem, m)}</g><path fill="${K[m].text}" transform="translate(${mark + gap} ${f(base)})" d="${wd.d}"/></svg>`;
}

// ---------- write ----------
const pageDir = path.join(root, 'pages/eagle-ui/final'), pkgDir = path.join(root, 'packages/eagle-ui/logo/final');
fs.rmSync(pkgDir, { recursive: true, force: true }); fs.mkdirSync(pkgDir, { recursive: true });
for (const d of fs.readdirSync(pageDir, { withFileTypes: true })) if (d.isDirectory()) fs.rmSync(path.join(pageDir, d.name), { recursive: true }); // earlier rounds live in git history
const png = (svg, px, out) => sharp(Buffer.from(svg), { density: 72 * px / 64 }).resize(px, px).png().toFile(out);
const out = [];
for (const w of WEIGHTS) {
  const members = [];
  for (const mem of MEMBERS) {
    const key = `${w.id}-${mem.id}`, dir = path.join(pageDir, key); fs.mkdirSync(dir, { recursive: true });
    const files = { icon: tileSvg(w, mem), mono: monoSvg(w, mem), fav16: fav16Svg(w, mem), 'lockup-dark': lockup(w, mem, 'dark'), 'lockup-light': lockup(w, mem, 'light') };
    for (const [k, svg] of Object.entries(files)) if (/clip-?path|<mask/i.test(svg)) throw new Error(`R-07 ${key} ${k}: no clip-path or mask on a mark`);
    for (const [k, svg] of Object.entries(files)) { fs.writeFileSync(path.join(dir, `${k}.svg`), svg + '\n'); fs.writeFileSync(path.join(pkgDir, `${key}-${k}.svg`), svg + '\n'); }
    await png(files.icon, 512, path.join(dir, 'icon-512.png')); await png(files.icon, 192, path.join(dir, 'icon-192.png')); await png(files.icon, 32, path.join(dir, 'favicon-32.png'));
    await sharp(Buffer.from(files.fav16), { density: 72 }).resize(16, 16, { kernel: 'nearest' }).png().toFile(path.join(dir, 'favicon-16.png'));
    members.push({ id: mem.id, name: mem.name, badge: mem.badge, svg: files,
      files: Object.fromEntries(['icon-512.png', 'icon-192.png', 'favicon-32.png', 'favicon-16.png', 'icon.svg', 'mono.svg', 'lockup-dark.svg', 'lockup-light.svg'].map((n) => [n.replace(/\.(png|svg)$/, ''), `${key}/${n}`])) });
  }
  const g = w.build();
  out.push({ id: w.id, name: w.name, say: w.say, base: !!w.base, what: w.what,
    geometry: { pyramids: [g.L, g.R].map((t) => t.map((p) => p.map(f))), sun: { c: g.s.map(f), r: g.r }, gap: GAP, clearance: f(triClear(g.s, g.L, g.r)) }, members });
}
const checks = ['R-07: each pyramid is a plain three-corner triangle; no clip-path or mask', 'both pyramids on one baseline', 'pyramids mirror images about x = 32 within 0.5',
  'sun centre on the axis within 0.5', 'sun clearance to left and right pyramid equal within 0.5 and equal to the base gap (4)', 'composition centred vertically within 0.5',
  'badge at least 2 units from the pyramids and the sun', '16 px: pyramids whole, mirrored, one baseline; eye outline centred; equal eye clearances; badge touches nothing'];
fs.writeFileSync(path.join(pageDir, 'marks.json'), JSON.stringify({ run: 'fleet-lu335 final round 3 (UTO-19728): Eagle family, Flat Akhet aligned', concept: 'c05 Akhet eye', grid: GRID, checks,
  lockup_prior_art: { name: 'Linear mark + sentence-case wordmark lockup', link: 'https://linear.app/brand' },
  family_prior_art: { name: 'Eagle family badges from explore round 2 (base tile + one badge)', link: 'https://brand.utopiamodels.ai/eagle-ui/explore/' },
  palette: { id: 'cyan', name: 'Clear sky', source: 'Radix Colors slate + cyan', link: 'https://www.radix-ui.com/colors', dark: K.dark, light: K.light }, weights: out }, null, 1) + '\n');
console.log('final marks', out.map((o) => `${o.id} clearance ${o.geometry.clearance}`).join(', '));
