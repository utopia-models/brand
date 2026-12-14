// Eagle Eye final round (fleet-lu335): three refinements of concept c05 "Akhet eye" (Utopia's Akhet, two peaks with the sun
// between, where the sun is an eagle's eye). Palette "Clear sky" = Radix Colors slate + cyan, read from the package, so this file
// holds no colour literals (brand-lint rule L) and no gold (rule G).
// usage: node gen-final.mjs <tools dir> <repo root>
//   tools dir = a folder with `npm i fontkit@2 sharp@0.33 @radix-ui/colors@3 geist@1` (Geist SemiBold for the wordmark outlines)
// Output: pages/eagle-ui/final/{marks.json, <id>/*.svg, <id>/*.png} and packages/eagle-ui/logo/final/<id>-*.svg
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const [toolsDir, root] = process.argv.slice(2);
const req = createRequire(path.resolve(toolsDir, 'node_modules', 'x.js'));
const R = req('@radix-ui/colors'), fontkit = req('fontkit'), sharp = req('sharp');
const font = fontkit.openSync(path.resolve(toolsDir, 'node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.ttf'));
const c = (name, step, dark = false) => R[name + (dark ? 'Dark' : '')][name + step];
// Clear sky (pages/eagle-ui/explore/palettes.json id "cyan")
const K = {
  dark: { bg: c('slate', 1, true), surface: c('slate', 2, true), text: c('slate', 12, true), muted: c('slate', 11, true), accent: c('cyan', 9, true), accentText: c('cyan', 11, true), hi: c('cyan', 12, true), subtle: c('cyan', 3, true) },
  light: { bg: c('slate', 1), surface: c('slate', 2), text: c('slate', 12), muted: c('slate', 11), accent: c('cyan', 9), accentText: c('cyan', 11), hi: c('cyan', 12), subtle: c('cyan', 3) },
};
const f = (n) => Math.round(n * 100) / 100;
const P = (p) => `${f(p[0])} ${f(p[1])}`;

// ---------- geometry ----------
const circ = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
// both points where the line a->b crosses circle (s, R) (used only for the brow slice inside the sun, never on a pyramid)
function cross(a, b, s, R) {
  const d = [b[0] - a[0], b[1] - a[1]], m = [a[0] - s[0], a[1] - s[1]];
  const A = d[0] ** 2 + d[1] ** 2, B = 2 * (m[0] * d[0] + m[1] * d[1]), C = m[0] ** 2 + m[1] ** 2 - R * R, q = Math.sqrt(B * B - 4 * A * C);
  return [(-B - q) / (2 * A), (-B + q) / (2 * A)].map((t) => [a[0] + t * d[0], a[1] + t * d[1]]);
}
// circle s,r with the cap above the line a->b cut off (a flat brow), returned clockwise through the bottom
function browDisk(s, r, a, b) {
  const [pa, pb] = cross(a, b, s, r);
  return `M${P(pa)}L${P(pb)}A${f(r)} ${f(r)} 0 1 1 ${P(pa)}Z`;
}
// A pyramid is always a whole triangle: three corners, nothing cut, clipped, masked or notched (rejected design R-07, Tyler 12-14:
// "the pyramids stay as is"). The eye sits above the pyramids or in the clear space between them, never on one.
const tri = (a, b, c) => ({ pts: [a, b, c], d: `M${P(a)}L${P(b)}L${P(c)}Z` });
const CLEAR = 1.5; // the least gap, in 64-unit box units, between the eye's bounding circle and any pyramid
function segDist(p, a, b) { const d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))); return Math.hypot(p[0] - a[0] - t * d[0], p[1] - a[1] - t * d[1]); }
function inTri(p, [a, b, c]) { const s = (u, v, w) => (u[0] - w[0]) * (v[1] - w[1]) - (v[0] - w[0]) * (u[1] - w[1]); const d1 = s(p, a, b), d2 = s(p, b, c), d3 = s(p, c, a); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); }
// R-07 check, vector: every pyramid path is exactly M L L Z (no arc, no extra corner = no notch), and the eye's bounding circle
// stays outside every pyramid's triangle with CLEAR to spare.
function checkWhole(v, g) {
  for (const t of g.pyramids) {
    if (!/^M[-\d. ]+L[-\d. ]+L[-\d. ]+Z$/.test(t.d)) throw new Error(`R-07 ${v.id}: pyramid is not a whole triangle: ${t.d}`);
    const gap = inTri(g.eye.c, t.pts) ? -1 : Math.min(...t.pts.map((p, i) => segDist(g.eye.c, p, t.pts[(i + 1) % 3]))) - g.eye.r;
    if (gap < CLEAR) throw new Error(`R-07 ${v.id}: the eye comes within ${f(gap)} of a pyramid (needs ${CLEAR})`);
  }
  for (const p of g.parts) if (p.cx !== undefined && Math.hypot(p.cx - g.eye.c[0], p.cy - g.eye.c[1]) + p.r > g.eye.r) throw new Error(`R-07 ${v.id}: an eye part leaves the eye`);
}
// tapered stroke from a 2-point top edge to a round end (the falcon's malar "tear-line" stripe)
function stripe(tl, tr, d, r) {
  const top = [(tl[0] + tr[0]) / 2, (tl[1] + tr[1]) / 2], u = [d[0] - top[0], d[1] - top[1]], L = Math.hypot(...u), n = [u[1] / L, -u[0] / L];
  const rt = [d[0] - n[0] * r, d[1] - n[1] * r], lt = [d[0] + n[0] * r, d[1] + n[1] * r], far = [d[0] + u[0] / L * r, d[1] + u[1] / L * r];
  const a = [rt[0] - d[0], rt[1] - d[1]], b = [far[0] - d[0], far[1] - d[1]], sw = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0;
  return `M${P(tl)}L${P(tr)}L${P(rt)}A${f(r)} ${f(r)} 0 0 ${sw} ${P(far)}A${f(r)} ${f(r)} 0 0 ${sw} ${P(lt)}Z`;
}

// ---------- variants: build -> {pyramids: [tri], hue: peaks|hills, eye: {c, r} bounding circle, parts: [{role, d}]} ----------
const V = [
  { id: 'a', name: 'A Flat Akhet', say: 'Flat',
    what: 'Geometric and flat, the closest child of the utopiamodels.ai Akhet: two whole pyramids, and the sun above in the clear space between their peaks, a solid disk with an almond eye cut under a straight brow.',
    falcon: 'Straight falcon brow across the top of the eye; pupil set forward, toward the beak side.',
    prior: { name: 'Material Design product icon keylines (Google)', link: 'https://m3.material.io/styles/icons/designing-icons', copy: 'circle keyline for the sun, triangle keylines for the pyramids, flat fills, no gradient' },
    build: () => { const s = [32, 17], r = 9, q = (x, y) => P([s[0] + x * r / 12, s[1] + y * r / 12]);
      return { hue: 'peaks', pyramids: [tri([4, 52], [18, 20], [32, 52]), tri([32, 52], [46, 20], [60, 52])], eye: { c: s, r },
        parts: [
          { role: 'sun', d: circ(...s, r) + `M${q(-9.5, -1.5)}L${q(9.5, -4)}C${q(9, 3)} ${q(5, 6.5)} ${q(0, 6.5)}C${q(-5, 6.5)} ${q(-9, 3.5)} ${q(-9.5, -1.5)}Z` },
          { role: 'pupil', d: circ(s[0] + 2 * r / 12, s[1] + r / 12, 2.8 * r / 12), cx: s[0] + 2 * r / 12, cy: s[1] + r / 12, r: 2.8 * r / 12 },
        ] }; } },
  { id: 'b', name: 'B Falcon eye', say: 'Falcon',
    what: 'The sun becomes the falcon\'s eye from today\'s Eagle Eye icon: a pointed lens eye, a round pupil and the tear-line stripe under it, rising above two whole low pyramids.',
    falcon: 'The falcon eye Tyler liked, kept as the design element: lens eye plus the malar tear-line stroke ending in a dot, all inside the eye (a straight stripe, no Horus curl).',
    prior: { name: 'Twitter bird (Martin Grasser, 2012), built only from circles', link: 'https://en.wikipedia.org/wiki/Twitter_bird', copy: 'every curve is a circle arc: sun, lens, pupil and the stripe end are arcs of one circle set' },
    build: () => { const s = [32, 22], r = 14, z = r / 17, w = (x, y) => [s[0] + (x - 32) * z, s[1] + (y - 27) * z], q = (x, y) => P(w(x, y)), pu = w(33.5, 23.6);
      return { hue: 'hills', pyramids: [tri([5, 56], [17, 38], [29, 56]), tri([35, 56], [47, 38], [59, 56])], eye: { c: s, r },
        parts: [
          { role: 'sun', d: circ(...s, r) + `M${q(18.5, 25)}A${f(18 * z)} ${f(18 * z)} 0 0 1 ${q(45.5, 22.5)}A${f(18 * z)} ${f(18 * z)} 0 0 1 ${q(18.5, 25)}Z` + stripe(w(25.6, 32), w(31.4, 31.2), w(26.2, 38.2), 2.9 * z) },
          { role: 'pupil', d: circ(...pu, 3.9 * z), cx: pu[0], cy: pu[1], r: 3.9 * z },
        ] }; } },
  { id: 'c', name: 'C Bold Akhet', say: 'Bold',
    what: 'Built for 16 px first: fewer, bigger shapes. A big sun with its top sliced flat into a brow and one round pupil, above two heavy whole pyramids. Every gap is at least one pixel at 16 px.',
    falcon: 'The flat brow slice gives the hooded falcon look; the pupil sits forward, toward the beak side, like the falcon icon.',
    prior: { name: 'Paul Rand\'s IBM and UPS simplification (fewest shapes that survive the smallest size)', link: 'https://www.paulrand.design/work/IBM.html', copy: 'reduce to three solid shapes, gaps sized for the smallest use' },
    build: () => { const s = [32, 20], r = 13;
      return { hue: 'peaks', pyramids: [tri([3, 58], [17, 32], [31, 58]), tri([33, 58], [47, 32], [61, 58])], eye: { c: s, r },
        parts: [{ role: 'sun', d: browDisk(s, r, [18, 13.5], [46, 9.5]) + circ(36, 21.5, 5), cx: 36, cy: 21.5, r: 5 }] }; } },
];

const colourOf = (role, m, onTile) => ({ peaks: K[m].text, hills: K[m].muted, sun: K[m].accent, pupil: K[m].hi })[role];
const glyph = (v, m) => { const g = v.build(); checkWhole(v, g); return `<path fill="${colourOf(g.hue, m)}" d="${g.pyramids.map((t) => t.d).join('')}"/>` + g.parts.map((p) => `<path fill="${colourOf(p.role, m)}" fill-rule="evenodd" d="${p.d}"/>`).join(''); };
const tileSvg = (v, rx = 14) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${rx}" fill="${K.dark.bg}"/>${glyph(v, 'dark')}</svg>`;
const monoSvg = (v) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="${(({ pyramids, parts }) => [...pyramids, ...parts].map((p) => p.d).join(''))(v.build())}"/></svg>`;
// favicon 16: hand-drawn on the 16 px grid (hand hinting, as pixel fonts and Windows 16 px icons are drawn), one palette colour per
// pixel and no anti-aliasing. Pyramids are drawn whole (apex, then one run per row that only widens); the eye is a hand-drawn sprite
// placed in the clear space. Sprite key: ' ' nothing, '.' tile (the eye's cut), C cyan, H cyan 12.
const PIX = {
  a: { hue: 'W', pyr: [[6, 4], [6, 11]], halves: [0, 0, 1, 1, 2, 2, 3, 3], eye: [1, 5, [' CCCC ', 'CCCCCC', 'C....C', 'CC.HCC', 'CCCCCC', ' CCCC ']] },
  b: { hue: 'M', pyr: [[9, 3], [9, 12]], halves: [0, 1, 1, 2, 2], eye: [1, 4, ['  CCCC  ', ' CCCCCC ', 'CCC.HH.C', 'C...HH.C', 'CC....CC', 'CC.CCCCC', ' C.CCCC ', '  CCCC  ']] },
  c: { hue: 'W', pyr: [[8, 4], [8, 11]], halves: [0, 1, 1, 2, 2, 3], eye: [1, 4, [' CCCCCC ', 'CCCCCCCC', 'CCCC..CC', 'CCCC..CC', 'CCCCCCCC', ' CCCCCC ', '  CCCC  ']] },
};
const CORNERS = [[0, 0], [0, 1], [0, 14], [0, 15], [1, 0], [1, 15], [14, 0], [14, 15], [15, 0], [15, 1], [15, 14], [15, 15]];
function grid16(v) {
  const spec = PIX[v.id], g = Array.from({ length: 16 }, () => Array(16).fill('.')), own = Array.from({ length: 16 }, () => Array(16).fill(''));
  for (const [y, x] of CORNERS) g[y][x] = ' ';
  const put = (y, x, ch, who) => { if (g[y]?.[x] !== '.' || own[y][x]) throw new Error(`R-07 ${v.id} 16 px: ${who} at row ${y} col ${x} lands on something`); g[y][x] = ch; own[y][x] = who; };
  spec.pyr.forEach(([y0, x0], i) => spec.halves.forEach((h, j) => { for (let x = x0 - h; x <= x0 + h; x++) put(y0 + j, x, spec.hue, 'p' + i); }));
  const [ey, ex, rows] = spec.eye; rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== ' ') put(ey + j, ex + i, ch, 'eye'); }));
  // R-07 check, 16 px: each pyramid is one run per row that never narrows going down (whole, no notch), and no eye pixel touches a
  // pyramid pixel side to side or top to bottom (at least one clear pixel between them).
  spec.pyr.forEach((_, i) => { let last = -1;
    for (let y = 0; y < 16; y++) { const xs = own[y].flatMap((o, x) => (o === 'p' + i ? [x] : [])); if (!xs.length) continue;
      if (xs[xs.length - 1] - xs[0] + 1 !== xs.length || xs.length < last) throw new Error(`R-07 ${v.id} 16 px: pyramid ${i} is not whole at row ${y}`); last = xs.length; } });
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (own[y][x] === 'eye') for (const [dy, dx] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if ((own[y + dy]?.[x + dx] || '').startsWith('p')) throw new Error(`R-07 ${v.id} 16 px: the eye touches a pyramid at row ${y} col ${x}`);
  return g.map((r) => r.join(''));
}
function fav16Svg(v) {
  const g = grid16(v), col = { '.': K.dark.bg, W: K.dark.text, M: K.dark.muted, C: K.dark.accent, H: K.dark.hi }; let rects = '';
  g.forEach((row, y) => { for (let x = 0; x < 16;) { let e = x; while (e < 16 && row[e] === row[x]) e++; if (row[x] !== ' ') rects += `<rect x="${x}" y="${y}" width="${e - x}" height="1" fill="${col[row[x]]}"/>`; x = e; } });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">${rects}</svg>`;
}

// wordmark "Eagle Eye" outlined from Geist SemiBold (tracking -0.02em, as the Geist headings)
function word(text, size) {
  const run = font.layout(text), s = size / font.unitsPerEm; let x = 0, d = '';
  run.glyphs.forEach((g, i) => { d += g.path.scale(s, -s).translate(x, 0).toSVG(); x += run.positions[i].xAdvance * s - 0.02 * size; });
  return { d, w: x + 0.02 * size };
}
function lockup(v, m) {
  const H = 40, mark = 32, size = 22, gap = 10, wd = word('Eagle Eye', size), base = H / 2 + size * 0.36;
  const W = Math.ceil(mark + gap + wd.w + 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><g transform="translate(0 ${(H - mark) / 2}) scale(${mark / 64})">${glyph(v, m)}</g><path fill="${K[m].text}" transform="translate(${mark + gap} ${f(base)})" d="${wd.d}"/></svg>`;
}

const pageDir = path.join(root, 'pages/eagle-ui/final'), pkgDir = path.join(root, 'packages/eagle-ui/logo/final');
fs.mkdirSync(pkgDir, { recursive: true });
const png = (svg, px, out) => sharp(Buffer.from(svg), { density: 72 * px / 64 }).resize(px, px).png().toFile(out);
const out = [];
for (const v of V) {
  const dir = path.join(pageDir, v.id); fs.mkdirSync(dir, { recursive: true });
  const files = { icon: tileSvg(v), mono: monoSvg(v), fav16: fav16Svg(v), 'lockup-dark': lockup(v, 'dark'), 'lockup-light': lockup(v, 'light') };
  for (const [k, svg] of Object.entries(files)) if (/clip-?path|<mask/i.test(svg)) throw new Error(`R-07 ${v.id} ${k}: no clip-path or mask on a mark`);
  for (const [k, svg] of Object.entries(files)) { fs.writeFileSync(path.join(dir, `${k}.svg`), svg + '\n'); fs.writeFileSync(path.join(pkgDir, `${v.id}-${k}.svg`), svg + '\n'); }
  await png(files.icon, 512, path.join(dir, 'icon-512.png')); await png(files.icon, 192, path.join(dir, 'icon-192.png'));
  await png(files.icon, 32, path.join(dir, 'favicon-32.png')); await sharp(Buffer.from(files.fav16), { density: 72 }).resize(16, 16, { kernel: 'nearest' }).png().toFile(path.join(dir, 'favicon-16.png'));
  out.push({ id: v.id, name: v.name, say: v.say, what: v.what, falcon: v.falcon, prior_art: v.prior,
    lockup_prior_art: { name: 'Linear mark + sentence-case wordmark lockup', link: 'https://linear.app/brand' },
    svg: files, files: { 'icon-512': `${v.id}/icon-512.png`, 'icon-192': `${v.id}/icon-192.png`, 'favicon-32': `${v.id}/favicon-32.png`, 'favicon-16': `${v.id}/favicon-16.png`, icon: `${v.id}/icon.svg`, mono: `${v.id}/mono.svg`, 'lockup-dark': `${v.id}/lockup-dark.svg`, 'lockup-light': `${v.id}/lockup-light.svg` } });
}
fs.writeFileSync(path.join(pageDir, 'marks.json'), JSON.stringify({ run: 'fleet-lu335 final round v2 (UTO-19728: pyramids whole, R-07)', concept: 'c05 Akhet eye', palette: { id: 'cyan', name: 'Clear sky', source: 'Radix Colors slate + cyan', link: 'https://www.radix-ui.com/colors', dark: K.dark, light: K.light }, variants: out }, null, 1) + '\n');
console.log('final marks', out.map((o) => o.id).join(' '));
