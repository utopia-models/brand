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
// both points where segment a->b crosses circle (s, R): [enter, exit]
function cross(a, b, s, R) {
  const d = [b[0] - a[0], b[1] - a[1]], m = [a[0] - s[0], a[1] - s[1]];
  const A = d[0] ** 2 + d[1] ** 2, B = 2 * (m[0] * d[0] + m[1] * d[1]), C = m[0] ** 2 + m[1] ** 2 - R * R, q = Math.sqrt(B * B - 4 * A * C);
  const t1 = (-B - q) / (2 * A), t2 = (-B + q) / (2 * A);
  if (!(t1 > 0 && t2 < 1)) throw new Error('peak geometry: the sun must bite the slope, not swallow a corner');
  return [[a[0] + t1 * d[0], a[1] + t1 * d[1]], [a[0] + t2 * d[0], a[1] + t2 * d[1]]];
}
// the Akhet: two peaks meeting at the valley V, the sun's round bite (radius R) taken out of both inner slopes. pk = [P0, P1, V, P2, P3]
function akhet(pk, s, R) {
  const [p0, p1, v, p2, p3] = pk; const [e1, x1] = cross(p1, v, s, R), [e2, x2] = cross(v, p2, s, R);
  return `M${P(p0)}L${P(p1)}L${P(e1)}A${f(R)} ${f(R)} 0 0 0 ${P(x1)}L${P(v)}L${P(e2)}A${f(R)} ${f(R)} 0 0 0 ${P(x2)}L${P(p2)}L${P(p3)}Z`;
}
// circle s,r with the cap above the line a->b cut off (a flat brow), returned clockwise through the bottom
function browDisk(s, r, a, b) {
  const [pa, pb] = cross([2 * a[0] - b[0], 2 * a[1] - b[1]], [2 * b[0] - a[0], 2 * b[1] - a[1]], s, r); // the brow line's two crossings
  return `M${P(pa)}L${P(pb)}A${f(r)} ${f(r)} 0 1 1 ${P(pa)}Z`;
}
// tapered stroke from a 2-point top edge to a round end (the falcon's malar "tear-line" stripe)
function stripe(tl, tr, d, r) {
  const top = [(tl[0] + tr[0]) / 2, (tl[1] + tr[1]) / 2], u = [d[0] - top[0], d[1] - top[1]], L = Math.hypot(...u), n = [u[1] / L, -u[0] / L];
  const rt = [d[0] - n[0] * r, d[1] - n[1] * r], lt = [d[0] + n[0] * r, d[1] + n[1] * r], far = [d[0] + u[0] / L * r, d[1] + u[1] / L * r];
  const a = [rt[0] - d[0], rt[1] - d[1]], b = [far[0] - d[0], far[1] - d[1]], sw = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0;
  return `M${P(tl)}L${P(tr)}L${P(rt)}A${f(r)} ${f(r)} 0 0 ${sw} ${P(far)}A${f(r)} ${f(r)} 0 0 ${sw} ${P(lt)}Z`;
}

// ---------- variants: each part is {d, role}; roles map to colours; all parts together are one even-odd path ----------
const V = [
  { id: 'a', name: 'A Flat Akhet', say: 'Flat',
    what: 'Geometric and flat, the closest child of the utopiamodels.ai Akhet: two sharp peaks, a round notch, the sun as a solid disk with an almond eye cut under a straight brow.',
    falcon: 'Straight falcon brow across the top of the eye; pupil set forward, toward the beak side.',
    prior: { name: 'Material Design product icon keylines (Google)', link: 'https://m3.material.io/styles/icons/designing-icons', copy: 'circle keyline for the sun, square keyline for the peaks, flat fills, no gradient' },
    build: (k) => { const s = [32, 32], r = 10, q = (x, y) => P([s[0] + x * r / 12, s[1] + y * r / 12]);
      return [
        { role: 'peaks', d: akhet([[4, 50], [18, 16], [32, 50], [46, 16], [60, 50]], s, r + k.gap) },
        { role: 'sun', d: circ(...s, r) + `M${q(-9.5, -1.5)}L${q(9.5, -4)}C${q(9, 3)} ${q(5, 6.5)} ${q(0, 6.5)}C${q(-5, 6.5)} ${q(-9, 3.5)} ${q(-9.5, -1.5)}Z` },
        { role: 'pupil', d: circ(s[0] + 2 * r / 12, s[1] + r / 12, 2.8 * r / 12 * k.pupil) },
      ]; } },
  { id: 'b', name: 'B Falcon eye', say: 'Falcon',
    what: 'The sun becomes the falcon\'s eye from today\'s Eagle Eye icon: a pointed lens eye, a round pupil and the tear-line stripe under it, rising between low peaks.',
    falcon: 'The falcon eye Tyler liked, kept as the design element: lens eye plus the malar tear-line stroke ending in a dot (a straight stripe, no Horus curl).',
    prior: { name: 'Twitter bird (Martin Grasser, 2012), built only from circles', link: 'https://en.wikipedia.org/wiki/Twitter_bird', copy: 'every curve is a circle arc: sun, lens, pupil and the stripe end are arcs of one circle set' },
    build: (k) => { const s = [32, 28], r = 13.5, z = r / 17, w = (x, y) => [s[0] + (x - 32) * z, s[1] + (y - 27) * z], q = (x, y) => P(w(x, y));
      return [
        { role: 'hills', d: akhet([[2, 52], [11, 27], [32, 52], [53, 27], [62, 52]], s, r + k.gap) },
        { role: 'sun', d: circ(...s, r) + `M${q(18.5, 25)}A${f(18 * z)} ${f(18 * z)} 0 0 1 ${q(45.5, 22.5)}A${f(18 * z)} ${f(18 * z)} 0 0 1 ${q(18.5, 25)}Z` + (k.stripe ? stripe(w(25.6, 32), w(31.4, 31.2), w(26.2, 38.2), 2.9 * z) : '') },
        { role: 'pupil', d: circ(...w(33.5, 23.6), 3.9 * z * k.pupil) },
      ]; } },
  { id: 'c', name: 'C Bold Akhet', say: 'Bold',
    what: 'Built for 16 px first: fewer, bigger shapes. A big sun with its top sliced flat into a brow, one round pupil, heavy peaks. Every gap is at least one pixel at 16 px.',
    falcon: 'The flat brow slice gives the hooded falcon look; the pupil sits forward, toward the beak side, like the falcon icon.',
    prior: { name: 'Paul Rand\'s IBM and UPS simplification (fewest shapes that survive the smallest size)', link: 'https://www.paulrand.design/work/IBM.html', copy: 'reduce to three solid shapes, gaps sized for the smallest use' },
    build: (k) => { const s = [32, 31], r = 13;
      return [
        { role: 'peaks', d: akhet([[1, 56], [14, 19], [32, 56], [50, 19], [63, 56]], s, r + k.gap + 1) },
        { role: 'sun', d: browDisk(s, r, [18, 24.5], [46, 20.5]) + circ(36, 32.5, 5 * k.pupil) },
      ]; } },
];
const BIG = { gap: 3, pupil: 1, stripe: true };

const colourOf = (role, m, onTile) => ({ peaks: K[m].text, hills: K[m].muted, sun: K[m].accent, pupil: K[m].hi })[role];
const glyph = (v, m, k) => v.build(k).map((p) => `<path fill="${colourOf(p.role, m)}" fill-rule="evenodd" d="${p.d}"/>`).join('');
const tileSvg = (v, k = BIG, rx = 14) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><clipPath id="t${v.id}"><rect width="64" height="64" rx="${rx}"/></clipPath></defs><rect width="64" height="64" rx="${rx}" fill="${K.dark.bg}"/><g clip-path="url(#t${v.id})">${glyph(v, 'dark', k)}</g></svg>`;
const monoSvg = (v) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="${v.build(BIG).map((p) => p.d).join('')}"/></svg>`;
// favicon 16: hand-drawn on the 16 px grid (hand hinting, as pixel fonts and Windows 16 px icons are drawn), one palette colour per
// pixel and no anti-aliasing. Key: ' ' transparent (tile corner), '.' tile, W ink, M muted ink, C cyan, H cyan 12.
const TOP = ['  ............  ', ' .............. ', '................'], BOT = ['................', ' .............. ', '  ............  '];
const PIX = {
  a: [...TOP, '...W........W...', '...W..CCCC..W...', '..WW.CCCCCC.WW..', '..WW.C....C.WW..', '..WW.CC.HCC.WW..', '..WW.CCCCCC.WW..', '..WWW.CCCC.WWW..',
    '.WWWWW....WWWWW.', '.WWWWWW..WWWWWW.', '.WWWWWWWWWWWWWW.', ...BOT],
  b: [TOP[0], TOP[1], '......CCCC......', '.....CCCCCC.....', '....CCC.HH.C....', '....C...HH.C....', '..M.CC...CCC.M..', '.MM.CC.CCCCC.MM.', '.MMM.CCCCCC.MMM.',
    '.MMMM.CCCC.MMMM.', '.MMMMM....MMMMM.', '.MMMMMM..MMMMMM.', '.MMMMMMMMMMMMMM.', ...BOT],
  c: [...TOP, '..W..........W..', '..W...CCCCCC.W..', '.WW.CCCCC..C.WW.', '.WW.CCCCC..C.WW.', '.WW.CCCCCCCC.WW.', '.WW.CCCCCCCC.WW.', '.WWW.CCCCCC.WWW.',
    '.WWWW.CCCC.WWWW.', '.WWWWW....WWWWW.', '.WWWWWW..WWWWWW.', '.WWWWWWWWWWWWWW.', BOT[1], BOT[2]],
};
function fav16Svg(v) {
  const g = PIX[v.id], col = { '.': K.dark.bg, W: K.dark.text, M: K.dark.muted, C: K.dark.accent, H: K.dark.hi }; let rects = '';
  if (g.length !== 16 || g.some((r) => r.length !== 16)) throw new Error(`favicon grid ${v.id} is not 16x16`);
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
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><g transform="translate(0 ${(H - mark) / 2}) scale(${mark / 64})">${glyph(v, m, BIG)}</g><path fill="${K[m].text}" transform="translate(${mark + gap} ${f(base)})" d="${wd.d}"/></svg>`;
}

const pageDir = path.join(root, 'pages/eagle-ui/final'), pkgDir = path.join(root, 'packages/eagle-ui/logo/final');
fs.mkdirSync(pkgDir, { recursive: true });
const png = (svg, px, out) => sharp(Buffer.from(svg), { density: 72 * px / 64 }).resize(px, px).png().toFile(out);
const out = [];
for (const v of V) {
  const dir = path.join(pageDir, v.id); fs.mkdirSync(dir, { recursive: true });
  const files = { icon: tileSvg(v), mono: monoSvg(v), fav16: fav16Svg(v), 'lockup-dark': lockup(v, 'dark'), 'lockup-light': lockup(v, 'light') };
  for (const [k, svg] of Object.entries(files)) { fs.writeFileSync(path.join(dir, `${k}.svg`), svg + '\n'); fs.writeFileSync(path.join(pkgDir, `${v.id}-${k}.svg`), svg + '\n'); }
  await png(files.icon, 512, path.join(dir, 'icon-512.png')); await png(files.icon, 192, path.join(dir, 'icon-192.png'));
  await png(files.icon, 32, path.join(dir, 'favicon-32.png')); await sharp(Buffer.from(files.fav16), { density: 72 }).resize(16, 16, { kernel: 'nearest' }).png().toFile(path.join(dir, 'favicon-16.png'));
  out.push({ id: v.id, name: v.name, say: v.say, what: v.what, falcon: v.falcon, prior_art: v.prior,
    lockup_prior_art: { name: 'Linear mark + sentence-case wordmark lockup', link: 'https://linear.app/brand' },
    svg: files, files: { 'icon-512': `${v.id}/icon-512.png`, 'icon-192': `${v.id}/icon-192.png`, 'favicon-32': `${v.id}/favicon-32.png`, 'favicon-16': `${v.id}/favicon-16.png`, icon: `${v.id}/icon.svg`, mono: `${v.id}/mono.svg`, 'lockup-dark': `${v.id}/lockup-dark.svg`, 'lockup-light': `${v.id}/lockup-light.svg` } });
}
fs.writeFileSync(path.join(pageDir, 'marks.json'), JSON.stringify({ run: 'fleet-lu335 final round', concept: 'c05 Akhet eye', palette: { id: 'cyan', name: 'Clear sky', source: 'Radix Colors slate + cyan', link: 'https://www.radix-ui.com/colors', dark: K.dark, light: K.light }, variants: out }, null, 1) + '\n');
console.log('final marks', out.map((o) => o.id).join(' '));
