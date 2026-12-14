// Eagle mark: Twin variations sheet (UTO-19728). Tyler 12-14: "I'm thinking we do the twin. So let's just do twin, but do variations and
// iterations of twin." and on round 4: "I don't like the glow ... it looks very amateur ... just static beams coming out of it."
// Base: round 4 "Twin Akhet" (two mirrored Giza pyramids, the eagle eye rising between them). Fourteen variations, hand-built SVG in
// code (the method Tyler praised for the 14 directions), each for the four Eagle products, as an app icon and favicons (32 and 16).
// NO beams, rays or glow: any light is a subtle gradient for depth only (checked). Colours: Radix slate + cyan (official blue = cyan 9),
// read from the package (brand-lint rule L: no literals here; rule G: no gold).
// Round 2 (Tyler 12-14): keep #1 Classic twin, #10 Crafted depth, #12 Horizon exactly; remove the rest (kept in a collapsed history
// block); new items numbered from 15: iterations of 1/10/12, museum-grade abstract ideas, and blue-shade rows. R-07 (whole pyramids)
// and R-08 (no static beams, no cheap glow) are checked for every item.
// usage: node gen-twin.mjs <tools dir> <repo root>   (tools dir: `npm i sharp@0.33 @radix-ui/colors@3`)
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const [toolsDir, root, flag, kitNum] = process.argv.slice(2); // `--kit <num>`: write only the logo kit of one item (rollout.mjs)
const req = createRequire(path.resolve(toolsDir, 'node_modules', 'x.js'));
const RX = req('@radix-ui/colors'), sharp = req('sharp');
const c = (name, step, dark = true) => RX[name + (dark ? 'Dark' : '')][name + step];
const WHITE = 'white';
const f = (n) => Math.round(n * 100) / 100, P = (p) => `${f(p[0])} ${f(p[1])}`;

// ---------- rules (same as round 4) ----------
const GIZA = 51.84, TAN = Math.tan(GIZA * Math.PI / 180), LIVE = [8, 56];
const circ = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
function segDist(p, a, b) { const d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))); return Math.hypot(p[0] - a[0] - t * d[0], p[1] - a[1] - t * d[1]); }
function inTri(p, [a, b, cc]) { const s = (u, v, w) => (u[0] - w[0]) * (v[1] - w[1]) - (v[0] - w[0]) * (u[1] - w[1]); const d1 = s(p, a, b), d2 = s(p, b, cc), d3 = s(p, cc, a); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); }
const triClear = (p, t, r) => (inTri(p, t) ? -1 : Math.min(...t.map((q, i) => segDist(p, q, t[(i + 1) % 3])))) - r;
const poly = (pts) => `M${pts.map(P).join('L')}Z`;
function pyramid(cx, hb, horizon, litSide) {
  const h = hb * TAN, A = [cx, horizon - h], L = [cx - hb, horizon], R = [cx + hb, horizon], F = [cx - litSide * 0.3 * hb, horizon];
  return { cx, hb, h, A, L, R, F, tri: [L, A, R], lit: litSide > 0 ? [A, F, R] : [L, F, A], shade: litSide > 0 ? [L, F, A] : [A, F, R], litSide };
}
// two mirrored pyramids (half-base hb, gap g at the base) and the eye (radius r) on the axis, `clear` units from each pyramid;
// the whole composition centred in the live area (or shifted by dy)
function twin({ hb = 12, g = 4, r = 8, clear = 4, dy = 0 }) {
  const cx = 32 - g / 2 - hb, base = 50, mk = (hz) => [pyramid(cx, hb, hz, 1), pyramid(64 - cx, hb, hz, -1)];
  let ps = mk(base); const cl = (y) => Math.min(...ps.map((p) => triClear([32, y], p.tri, r)));
  let lo = -60, hi = base; for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2; if (cl(m) > clear) lo = m; else hi = m; }
  const sh = (LIVE[0] + LIVE[1]) / 2 - ((lo - r) + base) / 2 + dy; ps = mk(base + sh);
  return { ps, s: [32, lo + sh], r, horizon: base + sh, clear };
}

// ---------- eyes ----------
const eyes = {
  almond: (s, r, col) => { const q = (x, y) => P([s[0] + x * r / 12, s[1] + y * r / 12]); return `<path fill="${col.sun}" fill-rule="evenodd" d="${circ(...s, r)}M${q(-9.5, -1.5)}L${q(9.5, -4)}C${q(9, 3)} ${q(5, 6.5)} ${q(0, 6.5)}C${q(-5, 6.5)} ${q(-9, 3.5)} ${q(-9.5, -1.5)}Z"/><path fill="${col.pupil}" d="${circ(s[0] + 2 * r / 12, s[1] + r / 12, 2.8 * r / 12)}"/>`; },
  ring: (s, r, col) => `<path fill="${col.sun}" fill-rule="evenodd" d="${circ(...s, r)}${circ(...s, r * 0.62)}"/><path fill="${col.sun}" d="${circ(s[0] + r * 0.14, s[1], r * 0.3)}"/>`,
  brow: (s, r, col) => { const z = r / 13, a = [s[0] - 14 * z, s[1] - 6.5 * z], b = [s[0] + 14 * z, s[1] - 10.5 * z];
    const cut = (u, v) => { const d = [v[0] - u[0], v[1] - u[1]], m = [u[0] - s[0], u[1] - s[1]], A = d[0] ** 2 + d[1] ** 2, B = 2 * (m[0] * d[0] + m[1] * d[1]), C = m[0] ** 2 + m[1] ** 2 - r * r, q = Math.sqrt(B * B - 4 * A * C); return [(-B - q) / (2 * A), (-B + q) / (2 * A)].map((t) => [u[0] + t * d[0], u[1] + t * d[1]]); };
    const [pa, pb] = cut(a, b); return `<path fill="${col.sun}" fill-rule="evenodd" d="M${P(pa)}L${P(pb)}A${f(r)} ${f(r)} 0 1 1 ${P(pa)}Z${circ(s[0] + 4 * z, s[1] + 1.5 * z, 5 * z)}"/>`; },
  cere: (s, r, col) => { const z = r / 17, w = (x, y) => [s[0] + (x - 32) * z, s[1] + (y - 27) * z], q = (x, y) => P(w(x, y));
    return `<path fill="${col.sun}" fill-rule="evenodd" d="${circ(...s, r)}M${q(18.5, 25)}A${f(18 * z)} ${f(18 * z)} 0 0 1 ${q(45.5, 22.5)}A${f(18 * z)} ${f(18 * z)} 0 0 1 ${q(18.5, 25)}ZM${q(25.6, 32)}L${q(31.4, 31.2)}L${q(28, 38.6)}A${f(2.9 * z)} ${f(2.9 * z)} 0 1 1 ${q(24.6, 36.6)}Z"/><path fill="${col.pupil}" d="${circ(...w(33.5, 23.6), 3.9 * z)}"/>`; },
  pupil: (s, r, col) => `<path fill="${col.sun}" fill-rule="evenodd" d="${circ(...s, r)}${circ(s[0] + r * 0.18, s[1] + r * 0.05, r * 0.42)}"/>`,
};
// ---------- product elements (Eagle Live: blue broadcast arcs, never red) ----------
const BADGE = { c: [53, 11], r: 6.5 };
function arcSector(s, r0, r1, a0, a1) { const p = (r, a) => [s[0] + r * Math.cos(a * Math.PI / 180), s[1] + r * Math.sin(a * Math.PI / 180)];
  return `M${P(p(r1, a0))}A${f(r1)} ${f(r1)} 0 0 1 ${P(p(r1, a1))}L${P(p(r0, a1))}A${f(r0)} ${f(r0)} 0 0 0 ${P(p(r0, a0))}Z`; }
const MEMBERS = [
  { id: 'eye', name: 'Eagle Eye', el: () => '' },
  { id: 'live', name: 'Eagle Live', el: (g, col) => { const pts = []; let d = '';
    for (const [a, b] of [[2.2, 3.6], [5, 6.4]]) for (const [t0, t1] of [[-158, -122], [-58, -22]]) { d += arcSector(g.s, g.r + a, g.r + b, t0, t1);
      for (const t of [t0, t1]) for (const rr of [g.r + a, g.r + b]) pts.push([g.s[0] + rr * Math.cos(t * Math.PI / 180), g.s[1] + rr * Math.sin(t * Math.PI / 180)]); }
    for (const q of pts) for (const p of g.ps) if (triClear(q, p.tri, 0) < 2) throw new Error('a broadcast arc comes within 2 of a pyramid');
    return `<path fill="${col.live}" d="${d}"/>`; } },
  { id: 'agent', name: 'Agent Eagle', el: (g, col) => { const [x, y] = BADGE.c; return `<path fill="${col.badge}" fill-rule="evenodd" d="${circ(x, y, BADGE.r)}M${x - 3.6} ${y - 2.9}L${x - 0.6} ${y}L${x - 3.6} ${y + 2.9}L${x - 3.6} ${y + 1.3}L${x - 2.3} ${y}L${x - 3.6} ${y - 1.3}ZM${x + 0.2} ${y + 1.8}h3.6v1.3h-3.6Z"/>`; } },
  { id: 'kit', name: 'Resource kit', el: (g, col) => { const [x, y] = BADGE.c; return `<path fill="${col.kit}" fill-rule="evenodd" d="${circ(x, y, BADGE.r)}${[-2.7, 0, 2.7].map((o) => `M${x - 3.2} ${y + o - 0.7}h6.4v1.4h-6.4Z`).join('')}"/>`; } },
];

// ---------- palettes per framing ----------
const DARK = { tile: c('slate', 1), lit: c('slate', 12), shade: c('slate', 11), mono: c('slate', 12), sun: c('cyan', 9), pupil: c('cyan', 12), live: c('cyan', 9), badge: c('slate', 12), kit: c('cyan', 11), px: { '.': c('slate', 1), W: c('slate', 12), M: c('slate', 11), C: c('cyan', 9), H: c('cyan', 12), K: c('cyan', 11) } };
const LIGHT = { tile: c('slate', 1, false), lit: c('slate', 9, false), shade: c('slate', 12, false), mono: c('slate', 12, false), sun: c('cyan', 9, false), pupil: c('cyan', 12, false), live: c('cyan', 9, false), badge: c('slate', 12, false), kit: c('cyan', 11, false), px: { '.': c('slate', 1, false), W: c('slate', 9, false), M: c('slate', 12, false), C: c('cyan', 9, false), H: c('cyan', 12, false), K: c('cyan', 11, false) } };
const BLUE = { tile: c('cyan', 9), lit: WHITE, shade: c('cyan', 4, false), mono: WHITE, sun: c('slate', 1), pupil: c('cyan', 9), live: WHITE, badge: WHITE, kit: WHITE, px: { '.': c('cyan', 9), W: WHITE, M: c('cyan', 4, false), C: c('slate', 1), H: c('cyan', 9), K: WHITE } };
const DEEP = { ...DARK, tile: c('cyan', 2), shade: c('cyan', 7), px: { ...DARK.px, '.': c('cyan', 2), M: c('cyan', 7) } };

// ---------- references (Tyler 12-14: "research other companies as well that have logos ... integrate resources") ----------
// Pointers and what we copy; no logo files are copied. Also in references.yaml and the resource kit (brand-logo-family-references).
const REFS = [
  { id: 'mastercard', name: 'Mastercard circles (Pentagram, 2016)', link: 'https://www.pentagram.com/work/mastercard/story', copy: 'two equal shapes paired on one axis; the symbol works without the name' },
  { id: 'atlassian', name: 'Atlassian product family', link: 'https://atlassian.design/foundations/logos', copy: 'one shape language across every product, each on the same tile; mark + wordmark lockups' },
  { id: 'workspace', name: 'Google Workspace icon family (2020)', link: 'https://workspace.google.com/blog/product-announcements/introducing-google-workspace', copy: 'a family of icons on one grid with one colour logic, bold enough for favicon sizes' },
  { id: 'linear', name: 'Linear', link: 'https://linear.app/brand', copy: 'a one-colour mark that holds on light and on dark' },
  { id: 'vercel', name: 'Vercel triangle', link: 'https://vercel.com/geist/brands', copy: 'a monochrome geometric symbol, no gradient, perfectly symmetric' },
  { id: 'arc', name: 'Arc browser', link: 'https://arc.net/', copy: 'character from one expressive detail in a simple glyph' },
  { id: 'raycast', name: 'Raycast', link: 'https://www.raycast.com/press', copy: 'depth from a subtle gradient inside a simple tile, never a glow' },
  { id: 'stripe', name: 'Stripe brand assets', link: 'https://stripe.com/newsroom/brand-assets', copy: 'restraint: a small confident mark with generous space around it' },
  { id: 'apple', name: 'Apple app icons (HIG)', link: 'https://developer.apple.com/design/human-interface-guidelines/app-icons', copy: 'one light source; dimension from two flat tones; a simplified glyph at small sizes' },
  { id: 'pentagram', name: 'Pentagram case studies', link: 'https://www.pentagram.com/work', copy: 'a symbol reduced until it works as a stamp, avatar and app icon' },
  { id: 'logobook', name: 'Logobook (symbol archive)', link: 'https://www.logobook.com/', copy: 'symmetric, paired and geometric symbol precedents to check a mark against' },
  { id: 'brandnew', name: 'Brand New (UnderConsideration)', link: 'https://www.underconsideration.com/brandnew/', copy: 'read the published reviews of paired and symbol rebrands before choosing' },
  { id: 'utopia', name: 'Utopia Akhet and the Eagle Eye falcon (our own)', link: 'https://brand.utopiamodels.ai/eagle-ui/explore/', copy: 'the Akhet line language and the falcon eye Tyler liked' },
  { id: 'escher', name: 'M. C. Escher (polyhedra and crystal prints)', link: 'https://mcescher.com/', copy: 'precise faceted solids where every plane has its own tone' },
  { id: 'vasarely', name: 'Victor Vasarely (Op-art spheres)', link: 'https://www.fondationvasarely.org/', copy: 'a sphere made from concentric rings whose centres drift' },
  { id: 'riley', name: 'Bridget Riley (stripe paintings)', link: 'https://www.tate.org.uk/art/artists/bridget-riley-1845', copy: 'parallel stripes whose width changes to make a flat shape move' },
  { id: 'albers', name: 'Josef Albers, Homage to the Square', link: 'https://www.albersfoundation.org/', copy: 'nested squares set low in the frame, colour changing by its neighbour' },
  { id: 'stripepress', name: 'Stripe Press covers', link: 'https://press.stripe.com/', copy: 'layered landscapes like cut paper under one light' },
  { id: 'guilloche', name: 'Guilloché (banknote engraving)', link: 'https://en.wikipedia.org/wiki/Guilloch%C3%A9', copy: 'rosettes and fine parallel engraved lines that no casual hand can copy' },
  { id: 'anadol', name: 'Refik Anadol (data sculpture)', link: 'https://refikanadol.com/', copy: 'depth built from many fine elements rather than one effect' },
  { id: 'auerbach', name: 'Tauba Auerbach (fold paintings)', link: 'https://taubaauerbach.com/', copy: 'a flat plane that reads as folded and lit by tone alone' },
  { id: 'roganbrown', name: 'Rogan Brown (layered paper sculpture)', link: 'https://www.roganbrown.com/', copy: 'many stacked cut layers, each a step deeper, edges razor crisp' },
  { id: 'elsamora', name: 'Elsa Mora (paper cut art)', link: 'https://elsamora.net/', copy: 'paper shapes stacked so each layer casts a crisp shadow on the next' },
  { id: 'gildersleeve', name: 'Owen Gildersleeve (paper craft illustration)', link: 'https://owengildersleeve.com/', copy: 'bold layered paper scenes with a single directional light' },
  { id: 'harper', name: 'Charley Harper (bird art)', link: 'https://en.wikipedia.org/wiki/Charley_Harper', copy: 'birds reduced to geometry where the eye alone carries the emotion' },
];
// ---------- the 14 variations ----------
// faces: 'two' (lit + shadow), 'mono' (one ink), 'outline' (stroked outline + ridge), 'steps' (tonal step courses), 'grad' (subtle gradient)
const V = [
  { id: 'v01', ref: 'apple', name: 'Classic twin', note: 'Round 4 Twin with the glow and beams removed: flat lit and shadow faces, almond eye.', pal: DARK, geo: {}, faces: 'two', eye: 'almond', e16: 'almond' },
  { id: 'v02', ref: 'vercel', name: 'Ink silhouettes', note: 'One-ink pyramids, no faces: the quietest version, Vercel-style monochrome with one blue eye.', pal: DARK, geo: {}, faces: 'mono', eye: 'almond', e16: 'almond' },
  { id: 'v03', ref: 'workspace', name: 'Heavy twin', note: 'Wider, heavier pyramids and a bigger eye for small sizes.', pal: DARK, geo: { hb: 13.5, g: 3, r: 9.5, clear: 3 }, faces: 'two', eye: 'pupil', e16: 'pupil' },
  { id: 'v04', ref: 'linear', name: 'Daylight', note: 'Light tile, dark stone faces, blue eye: the twin for light surfaces.', pal: LIGHT, geo: {}, faces: 'two', eye: 'almond', e16: 'almond' },
  { id: 'v05', ref: 'atlassian', name: 'Blue tile', note: 'The official blue fills the tile; white pyramids, a dark eye. Most recognisable on a home screen.', pal: BLUE, geo: {}, faces: 'two', eye: 'almond', e16: 'almond' },
  { id: 'v06', ref: 'mastercard', name: 'Ring eye', note: 'The eye as a ring with a pupil set forward: negative space instead of a disk.', pal: DARK, geo: {}, faces: 'two', eye: 'ring', e16: 'ring' },
  { id: 'v07', ref: 'utopia', name: 'Falcon cere', note: 'The falcon eye from today\'s Eagle Eye icon: lens eye with the tear-line stripe, inside the eye only.', pal: DARK, geo: { r: 9 }, faces: 'two', eye: 'cere', e16: 'cere' },
  { id: 'v08', ref: 'arc', name: 'Hooded brow', note: 'The sun sliced flat into a falcon brow, one round pupil: the eagle\'s stare.', pal: DARK, geo: { r: 9 }, faces: 'two', eye: 'brow', e16: 'brow' },
  { id: 'v09', ref: 'stripe', name: 'Low sun', note: 'Big pyramids and a small eye nested low between the peaks, like the first minute of sunrise.', pal: DARK, geo: { hb: 13, g: 4, r: 6, clear: 3 }, faces: 'two', eye: 'pupil', e16: 'pupil' },
  { id: 'v10', ref: 'raycast', name: 'Crafted depth', note: 'Depth from subtle gradients only: a deep-blue night tile, faces that shade toward the base, a gently lit eye. No glow, no beams.', pal: DEEP, geo: {}, faces: 'grad', eye: 'almond', e16: 'almond' },
  { id: 'v11', ref: 'utopia', name: 'Line twin', note: 'Utopia\'s line language: pyramid outlines and ridges drawn as one weight, a solid blue eye.', pal: DARK, geo: {}, faces: 'outline', eye: 'almond', e16: 'almond' },
  { id: 'v12', ref: 'stripe', name: 'Horizon', note: 'A thin horizon line runs under both pyramids, the eye rising above it.', pal: DARK, geo: {}, faces: 'two', eye: 'almond', e16: 'almond', horizon: true },
  { id: 'v13', ref: 'pentagram', name: 'Seal', note: 'The twin set in a round seal: works as a stamp, an avatar and an app icon.', pal: DARK, geo: { hb: 7.5, g: 2, r: 5, clear: 2.5 }, faces: 'two', eye: 'almond', e16: 'pupil', seal: true },
  { id: 'v14', ref: 'logobook', name: 'Stone courses', note: 'The faces built from tonal stone courses (bands), Giza\'s stepped core; silhouettes stay whole.', pal: DARK, geo: {}, faces: 'steps', eye: 'pupil', e16: 'pupil' },
];
for (const v of V) { v.num = +v.id.slice(1); v.group = ['v01', 'v10', 'v12'].includes(v.id) ? 'kept' : 'removed'; }
// ---------- round 2 ----------
const SHADES = { sky: { name: 'sky', sun: c('cyan', 11), stops: [c('cyan', 12), c('cyan', 10)] }, ocean: { name: 'ocean', sun: c('cyan', 8), stops: [c('cyan', 9), c('cyan', 7)] },
  twotone: { name: 'two-tone', sun: c('cyan', 9), lin: [c('cyan', 11), c('cyan', 8)], stops: [c('cyan', 11), c('cyan', 8)] } };
const shadePal = (pal, sh) => ({ ...pal, sun: sh.sun, live: sh.sun, px: { ...pal.px, C: sh.sun } });
const base = (id) => V.find((v) => v.id === id);
const R2 = [
  // iterations of #1, #10, #12
  { from: 'v01', name: 'Classic, wide stance', note: 'Classic twin with the pyramids set further apart; the eye has more air.', ref: 'apple', geo: { hb: 11, g: 7 } },
  { from: 'v01', name: 'Classic, big eye', note: 'Classic twin with a larger eye for small sizes.', ref: 'apple', geo: { r: 10, clear: 3 } },
  { from: 'v01', name: 'Classic, high contrast', note: 'Brighter lit faces and deeper shadow faces: the stone reads harder.', ref: 'apple', pal: { lit: WHITE, shade: c('slate', 8) } },
  { from: 'v10', name: 'Depth, dawn tile', note: 'Crafted depth on a lighter dawn tile, faces lit from above.', ref: 'raycast', grad: { tile: [c('cyan', 3), c('cyan', 6)], lit: [WHITE, c('cyan', 11)], shade: [c('cyan', 7), c('cyan', 4)] } },
  { from: 'v10', name: 'Depth, ridge light', note: 'Crafted depth with a fine lit ridge on each pyramid, like a sharp stone edge.', ref: 'raycast', ridge: true },
  { from: 'v10', name: 'Depth, sphere eye', note: 'Crafted depth with the eye shaded as a sphere and a small specular point.', ref: 'raycast', eyeStops: [WHITE, c('cyan', 9), c('cyan', 7)], spec: true },
  { from: 'v10', name: 'Depth, ground plane', note: 'Crafted depth standing on a ground plane that fades into the night.', ref: 'raycast', ground: 'grad' },
  { from: 'v12', name: 'Horizon, ground band', note: 'The horizon becomes a solid ground band under both pyramids.', ref: 'stripe', ground: 'flat' },
  { from: 'v12', name: 'Horizon, low sun', note: 'A smaller eye sitting low between the peaks, just above the horizon line.', ref: 'stripe', geo: { r: 6, clear: 2.5 } },
  { from: 'v12', name: 'Horizon, double line', note: 'Two horizon lines, the second thinner: ground and reflection.', ref: 'stripe', horizon2: true },
  { from: 'v10', name: 'Horizon with depth', note: 'A twist joining two kept marks: Crafted depth with the Horizon line.', ref: 'raycast', horizon: true },
  // museum-grade new ideas
  { from: 'v01', art: 'guilloche', name: 'Guilloché', note: 'Banknote engraving: the eye is a guilloché rosette, the faces are engraved with fine parallel lines over solid stone.', ref: 'guilloche', e16: 'ring' },
  { from: 'v01', art: 'opart', name: 'Op-art', note: 'Bridget Riley stripes widening toward the base make the pyramids breathe; the eye is a Vasarely sphere of drifting rings.', ref: 'riley', e16: 'ring' },
  { from: 'v01', art: 'facet', name: 'Faceted glass', note: 'Each pyramid cut into six glass facets, each its own tone; the eye is a faceted gem.', ref: 'escher' },
  { from: 'v01', art: 'albers', name: 'Homage to the square', note: 'The twin set in front of three nested squares in deepening blues, Albers-style.', ref: 'albers' },
  { from: 'v01', art: 'paper', name: 'Layered paper', note: 'Cut-paper dunes and pyramids, each layer casting a crisp paper shadow; the eye in stacked paper discs.', ref: 'stripepress' },
];
let n = 15; const NEW = [];
for (const r of R2) { const b = base(r.from); NEW.push({ ...b, ...r, id: 'n' + n, num: n++, group: r.art ? 'museum' : 'iteration', pal: r.pal ? { ...b.pal, ...r.pal, px: { ...b.pal.px, W: r.pal.lit || b.pal.px.W, M: r.pal.shade || b.pal.px.M } } : b.pal, geo: { ...b.geo, ...(r.geo || {}) }, e16: r.e16 || b.e16 }); }
for (const bid of ['v01', 'v10', 'v12']) for (const k of ['sky', 'ocean', 'twotone']) { const b = base(bid), sh = SHADES[k];
  NEW.push({ ...b, id: 'n' + n, num: n++, group: 'shade', name: `${b.name}, ${sh.name} blue`, note: `#${b.num} ${b.name} with the eye in the ${sh.name} blue${k === 'twotone' ? ' (two tones within the official family)' : ''}.`, shade: sh, pal: shadePal(b.pal, sh), shadeOf: b.num }); }
V.push(...NEW);
// ---------- round 3 (Tyler 12-14: "I really, really like 39 two-tone blue ... iterations on 39", eyes with "more emotion",
// layered paper "not nearly good enough yet", keep 20, 21, 28, 30, 35, 36) ----------
const KEEP2 = [20, 21, 28, 30, 35, 36, 39];
for (const v of V) if (['iteration', 'museum', 'shade'].includes(v.group)) v.group = KEEP2.includes(v.num) ? 'kept' : 'removed2';
// emotional eyes: 15 bases, each in two variants (a: as drawn, b: tilted with the catchlight moved), so no two new items share an eye
const EYE_BASES = [
  { id: 'E1', name: 'focused', open: 'almond', iris: 0.3, pupil: 0.15, dx: 0.12, catch: [0.08, -0.1] },
  { id: 'E2', name: 'fierce', open: 'narrow', iris: 0.26, pupil: 0.13, dx: 0.22, brow: [-0.78, -0.22], catch: [0.28, -0.08] },
  { id: 'E3', name: 'calm', open: 'round', ro: 0.6, iris: 0.36, pupil: 0.18, dy: 0.08, lid: -0.05, catch: [-0.06, 0] },
  { id: 'E4', name: 'wise', open: 'round', ro: 0.64, iris: 0.42, rings: 2, pupil: 0.16, brow: [-0.86, -0.72], catch: [0.1, -0.16] },
  { id: 'E5', name: 'alert', open: 'round', ro: 0.7, iris: 0.28, pupil: 0.11, catch: [0.08, -0.12] },
  { id: 'E6', name: 'falcon', open: 'lens', iris: 0.3, pupil: 0.15, dx: 0.08, cere: true, catch: [0.14, -0.12] },
  { id: 'E7', name: 'hooded', open: 'round', ro: 0.56, iris: 0.34, pupil: 0.16, dx: 0.1, brow: [-0.32, -0.32], catch: [0.18, -0.02] },
  { id: 'E8', name: 'hunter', open: 'almond', iris: 0.28, pupil: 0.14, dx: 0.2, tilt: -12, catch: [0.28, -0.08] },
  { id: 'E9', name: 'side glance', open: 'almond', iris: 0.26, pupil: 0.13, dx: 0.42, catch: [0.48, -0.06] },
  { id: 'E10', name: 'hypnotic', open: 'round', ro: 0.66, iris: 0.5, rings: 3, pupil: 0.12, catch: null },
  { id: 'E11', name: 'sage', open: 'narrow', iris: 0.3, rings: 1, pupil: 0.14, brow: [-0.7, -0.6], catch: [0.1, -0.06] },
  { id: 'E12', name: 'gentle', open: 'round', ro: 0.6, iris: 0.44, pupil: 0.22, catch: [0.12, -0.14], catch2: [-0.1, 0.12] },
  { id: 'E13', name: 'proud', open: 'lens', iris: 0.32, pupil: 0.14, tilt: 10, catch: [0.12, -0.14] },
  { id: 'E14', name: 'determined', open: 'almond', iris: 0.3, pupil: 0.15, dx: 0.1, brow: [-0.5, -0.4], catch: [0.18, -0.06] },
  { id: 'E15', name: 'curious', open: 'round', ro: 0.62, iris: 0.3, pupil: 0.13, dx: 0.14, dy: -0.12, tilt: 8, catch: [0.2, -0.24] },
];
const EYES3 = EYE_BASES.flatMap((e) => [{ ...e, vid: e.id + 'a' }, { ...e, vid: e.id + 'b', tilt: (e.tilt || 0) + (e.tilt ? -6 : 7), catch: e.catch ? [-e.catch[0] * 0.6, e.catch[1]] : null }]);
const DARKEYE = c('slate', 1);
function capAbove(cx, cy, rr, a, b2) { const d = [b2[0] - a[0], b2[1] - a[1]], m = [a[0] - cx, a[1] - cy], A = d[0] ** 2 + d[1] ** 2, B = 2 * (m[0] * d[0] + m[1] * d[1]), C = m[0] ** 2 + m[1] ** 2 - rr * rr, q = Math.sqrt(B * B - 4 * A * C);
  const [p1, p2] = [(-B - q) / (2 * A), (-B + q) / (2 * A)].map((t) => [a[0] + t * d[0], a[1] + t * d[1]]); return `M${P(p1)}L${P(p2)}A${f(rr)} ${f(rr)} 0 0 0 ${P(p1)}Z`; }
function eyeX(e, s, r, sun) { const [cx, cy] = s, X = (x) => cx + x * r, Y = (y) => cy + y * r; let o = `<path fill="${sun}" d="${circ(cx, cy, r)}"/>`;
  const ic = [X(e.dx || 0), Y(e.dy || 0)];
  if (e.open === 'round') o += `<path fill="${DARKEYE}" d="${circ(cx, cy, r * e.ro)}"/>`;
  else if (e.open === 'almond') { const q = (x, y) => P([cx + x * r / 12, cy + y * r / 12]); o += `<path fill="${DARKEYE}" d="M${q(-9.5, -1.5)}L${q(9.5, -4)}C${q(9, 3)} ${q(5, 6.5)} ${q(0, 6.5)}C${q(-5, 6.5)} ${q(-9, 3.5)} ${q(-9.5, -1.5)}Z"/>`; }
  else { const R2 = r * (e.open === 'narrow' ? 1.9 : 1.15); o += `<path fill="${DARKEYE}" d="M${P([X(-0.82), Y(0.04)])}A${f(R2)} ${f(R2)} 0 0 1 ${P([X(0.82), Y(-0.08)])}A${f(R2)} ${f(R2)} 0 0 1 ${P([X(-0.82), Y(0.04)])}Z"/>`; }
  const ir = r * e.iris; if (e.rings >= 2) o += `<circle cx="${f(ic[0])}" cy="${f(ic[1])}" r="${f(ir * 1.22)}" fill="${c('cyan', 8)}"/>`;
  o += `<circle cx="${f(ic[0])}" cy="${f(ic[1])}" r="${f(ir)}" fill="${c('cyan', 11)}"/>`;
  if (e.rings >= 1) o += `<circle cx="${f(ic[0])}" cy="${f(ic[1])}" r="${f(ir * 0.72)}" fill="${c('cyan', 9)}"/>`;
  if (e.rings >= 3) o += `<circle cx="${f(ic[0])}" cy="${f(ic[1])}" r="${f(ir * 0.5)}" fill="${c('cyan', 12)}"/>`;
  o += `<circle cx="${f(ic[0])}" cy="${f(ic[1])}" r="${f(r * e.pupil)}" fill="${DARKEYE}"/>`;
  if (e.catch) o += `<circle cx="${f(X(e.catch[0]))}" cy="${f(Y(e.catch[1]))}" r="${f(r * 0.07)}" fill="${WHITE}"/>`;
  if (e.catch2) o += `<circle cx="${f(X(e.catch2[0]))}" cy="${f(Y(e.catch2[1]))}" r="${f(r * 0.04)}" fill="${WHITE}"/>`;
  if (e.lid != null && e.open === 'round') o += `<path fill="${sun}" d="${capAbove(cx, cy, r * e.ro + 0.05, [X(-1), Y(e.lid)], [X(1), Y(e.lid)])}"/><path d="M${P([X(-Math.sqrt(e.ro ** 2 - e.lid ** 2)), Y(e.lid)])}H${f(X(Math.sqrt(e.ro ** 2 - e.lid ** 2)))}" stroke="${DARKEYE}" stroke-width="${f(r * 0.07)}"/>`;
  if (e.cere) o += `<path fill="${DARKEYE}" d="M${P([X(-0.28), Y(0.36)])}L${P([X(-0.02), Y(0.34)])}L${P([X(-0.3), Y(0.82)])}L${P([X(-0.44), Y(0.76)])}Z"/>`;
  if (e.brow) o += `<path fill="${DARKEYE}" d="${capAbove(cx, cy, r, [X(-1), Y(e.brow[0])], [X(1), Y(e.brow[1])])}"/>`;
  return e.tilt ? `<g transform="rotate(${e.tilt} ${f(cx)} ${f(cy)})">${o}</g>` : o; }
const e16Of = (e) => (e.cere ? 'cere' : e.brow ? 'brow' : e.open === 'round' ? (e.lid != null ? 'pupil' : 'ring') : 'almond');
let ei = 0; const nextEye = () => EYES3[ei++];
const R3 = [];
const b39 = V.find((v) => v.num === 39), b30 = V.find((v) => v.num === 30), b35 = V.find((v) => v.num === 35), b36 = V.find((v) => v.num === 36), b20 = V.find((v) => v.num === 20), b21 = V.find((v) => v.num === 21), b28 = V.find((v) => v.num === 28);
const TT = { name: 'two-tone', sun: c('cyan', 9), lin: [c('cyan', 12), c('cyan', 7)] };
const lead = [
  ['#39 pop: deeper two-tone', 'The two blues pushed apart (cyan 12 over cyan 7) and a crisp lit edge on each pyramid.', { edge: true }],
  ['#39 pop: fierce', 'Deeper two-tone with a fierce falcon brow and edge light.', { edge: true }],
  ['#39 pop: calm, side-lit', 'The two tones run left to right, like light from the side; a calm half-lidded eye.', { edge: true, linH: true }],
  ['#39 pop: wise', 'Two-tone with iris rings and a level brow: the old, wise eagle.', { edge: true }],
  ['#39 pop: alert', 'Two-tone, wide alert eye, edge light on the stone.', { edge: true }],
  ['#39 paper', '#39 rebuilt as cut paper: stacked horizon bands and pyramids, each layer casting a crisp paper shadow.', { paperish: true }],
  ['#39 engraved', '#39 with fine engraved lines on the shadow faces and a triple horizon, like a banknote vignette.', { engraved: true, edge: true }],
  ['#39 night depth', '#39 on the crafted-depth night tile, two-tone eye, edge light.', { night: true, edge: true }],
];
const eyeOrder39 = ['E1a', 'E2a', 'E3a', 'E4a', 'E5a', 'E14a', 'E8a', 'E13a'];
lead.forEach(([name, note, o], i) => { const e = EYES3.find((x) => x.vid === eyeOrder39[i]); R3.push({ ...b39, ...o, shade: TT, pal: { ...b39.pal, px: { ...b39.pal.px, C: c('cyan', 9) } }, name, note, ref: o.paperish ? 'elsamora' : o.engraved ? 'guilloche' : 'harper', eyeP: e, e16: e16Of(e), group: 'lead', faces: o.night ? 'grad' : b39.faces }); });
const usedEyes = new Set(eyeOrder39); const freshEye = () => { const e = EYES3.find((x) => !usedEyes.has(x.vid)); usedEyes.add(e.vid); return e; };
const paperDefs = [
  ['Paper: night layers', 'Five stacked dune layers and two-layer pyramids, each layer a darker step with a crisp offset shadow.', { dunes: 5 }, 'roganbrown'],
  ['Paper: dawn', 'Lighter dawn paper with the eye in five stacked rings.', { dawn: true, discs: 5 }, 'gildersleeve'],
  ['Paper: two-tone sun', 'Layered paper with the #39 two-tone eye on a paper disc stack.', { discs: 4, twotone: true }, 'elsamora'],
  ['Paper: deep dunes', 'Deep dunes, small eye, the pyramids standing on three paper layers.', { dunes: 6, small: true }, 'roganbrown'],
  ['Paper: slate', 'Slate paper layers with one blue eye: the quietest paper version.', { slate: true }, 'elsamora'],
  ['Paper: matted', 'The paper scene in a three-layer paper mat, like a framed print.', { frame: true }, 'gildersleeve'],
];
paperDefs.forEach(([name, note, o, ref], i) => { const e = freshEye(); R3.push({ ...b30, art: 'paper2', paper: o, name, note: (i < 3 ? 'Iteration of #30. ' : '') + note, ref, eyeP: e, e16: e16Of(e), group: 'paper' }); });
[[b35, 'Ocean depth, ridge light', { ridge: true }], [b35, 'Ocean depth, ground', { ground: 'grad' }], [b36, 'Two-tone depth, sphere', { spec: true, eyeStops: [WHITE, c('cyan', 9), c('cyan', 6)] }], [b36, 'Two-tone depth, ridge', { ridge: true }]].forEach(([b, name, o]) => { const e = freshEye(); R3.push({ ...b, ...o, name: `#${b.num} iteration: ${name}`, note: `Iteration of #${b.num} with the ${e.name} eye.`, eyeP: e, e16: e16Of(e), group: 'depth' }); });
[[b20, 'sphere, key light left', { eyeStops: [WHITE, c('cyan', 10), c('cyan', 7)] }], [b20, 'deep sphere', { eyeStops: [c('cyan', 12), c('cyan', 9), c('cyan', 5)] }], [b21, 'long ground', { groundCols: [c('cyan', 5), c('slate', 1)] }], [b21, 'ground and horizon', { horizon: true }],
 [b20, 'sphere eye on a ground plane', { ground: 'grad', horizon: true, contact: true, eyeStops: [WHITE, c('cyan', 9), c('cyan', 6)] }], [b20, 'sphere on ground, stepped', { ground: 'bands', contact: true, eyeStops: [c('cyan', 12), c('cyan', 9), c('cyan', 7)] }]].forEach(([b, name, o]) => { const e = freshEye(); R3.push({ ...b, ...o, name: `#${b.num} iteration: ${name}`, note: `Iteration of #${b.num}${o.contact ? ' with a shaded sphere eye resting over a ground plane and a stepped contact shadow' : ''}; ${e.name} eye.`, eyeP: e, e16: e16Of(e), group: 'depth' }); });
[['fine facets', { fine: true }], ['dawn glass', { dawn: true }], ['slate glass', { slate: true }]].forEach(([name, o]) => { const e = freshEye(); R3.push({ ...b28, art: 'facet2', facet: o, name: `#28 iteration: ${name}`, note: `Iteration of #28 Faceted glass (${name}); ${e.name} eye.`, eyeP: e, e16: e16Of(e), group: 'facet' }); });
for (const r of R3) { r.id = 'n' + n; r.num = n++; }
V.push(...R3);
// ---------- round 4 (Tyler 12-14: "iterations of 4639 engraved ... and iterations of 4539 paper"; #47 night depth as reference) ----------
const b46 = V.find((x) => x.num === 46), b45 = V.find((x) => x.num === 45);
const R4 = [
  ...[['fine engraving', 'Twice the line density on the shadow faces, like a finer burin.', { engStep: 0.5, engW: 0.16 }],
    ['cross-hatched', 'Engraved lines on both faces, finer on the lit face, as in a banknote vignette.', { engBoth: true }],
    ['triple horizon', 'Three engraved horizon lines stepping down in weight.', { hLines: [2, 3.4, 4.6] }],
    ['engraved eye', 'A guilloché rosette engraved inside the eye, behind the almond.', { rosette: true }],
    ['night engraving', 'The engraved #46 on the crafted-depth night tile (#47 as the reference).', { faces: 'grad', night: true }],
    ['bold engraving', 'Heavier edge light and engraving, the two blues pushed further apart.', { engW: 0.32, edgeW: 0.8, shade: { name: 'two-tone', sun: c('cyan', 9), lin: [c('cyan', 12), c('cyan', 6)] } }]]
    .map(([name, note, o]) => ({ ...b46, ...o, name: `#46 ${name}`, note: `Iteration of #46 (#39 engraved): ${note}`, ref: 'guilloche', group: 'r4-46' })),
  ...[['deeper layers', 'Five ground layers stacked under the horizon, each with its paper shadow.', { paperBands: [[c('cyan', 2), 0], [c('cyan', 3), 2.4], [c('cyan', 4), 4.8], [c('cyan', 5), 7.2], [c('cyan', 6), 9.6]] }],
    ['paper and engraving', '#45 paper with #46 engraving on the shadow faces: the two picks joined.', { engraved: true }],
    ['dawn paper', 'Lighter dawn layers under the horizon.', { paperBands: [[c('cyan', 5), 0], [c('cyan', 6), 3], [c('cyan', 7), 6]] }],
    ['layered pyramids', 'Each pyramid built from two paper layers, the inner one stepped in.', { paperPyr: true }],
    ['paper mat', 'The paper scene inside a two-layer paper mat, like a framed print.', { paperFrame: true }],
    ['deep shadows', 'Longer paper shadows for more depth between the layers.', { shadowOff: 1.5 }]]
    .map(([name, note, o]) => ({ ...b45, ...o, name: `#45 ${name}`, note: `Iteration of #45 (#39 paper): ${note}`, ref: 'elsamora', group: 'r4-45' })),
];
for (const r of R4) { r.id = 'n' + n; r.num = n++; }
V.push(...R4);
const lum = (hx) => { const ch = [1, 3, 5].map((i) => parseInt(hx.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// ---------- checks ----------
function check(id, g, svg) {
  const err = (m) => { throw new Error(`twin ${id}: ${m}`); };
  for (const p of g.ps) { const [L, A, R] = p.tri, sl = Math.atan2(R[1] - A[1], R[0] - A[0]) * 180 / Math.PI;
    if (Math.abs(sl - GIZA) > 1) err(`slope ${f(sl)} is not Giza`); if (Math.abs(A[0] - (L[0] + R[0]) / 2) > 0.01) err('pyramid not symmetric');
    if (triClear(g.s, p.tri, g.r) < g.clear - 0.5) err('R-07: the eye is too close to a pyramid'); if (triClear(BADGE.c, p.tri, BADGE.r) < 2) err('badge touches a pyramid'); }
  if (Math.abs(g.ps[0].L[1] - g.ps[1].L[1]) > 0.01 || Math.abs(g.ps[0].A[0] + g.ps[1].A[0] - 64) > 0.5) err('pyramids not mirrored on one horizon');
  if (Math.abs(g.s[0] - 32) > 0.5) err('eye off the axis');
  if (/clip-?path|<mask/i.test(svg)) err('R-07: no clip-path or mask');
  if (/radialGradient/.test(svg) && !/id="eyeg/.test(svg)) err('no glow: a radial gradient is allowed only inside the eye');
  if (/stroke-opacity|opacity="0?\.[0-4]/.test(svg.replace(/<g class="course".*?<\/g>/g, ''))) err('no beams or haze: no translucent overlays');
  for (const m of svg.matchAll(/(fill|stroke|stop-color)="(#[0-9a-f]{6})"/gi)) { const hx = m[2], [r, gg, b] = [1, 3, 5].map((i) => parseInt(hx.slice(i, i + 2), 16) / 255), mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), d = mx - mn;
    if (!d) continue; const h = (((mx === r ? ((gg - b) / d) % 6 : mx === gg ? (b - r) / d + 2 : (r - gg) / d + 4) * 60) + 360) % 360, s = d / (1 - Math.abs(mx + mn - 1));
    if (s > 0.3 && (h >= 330 || h <= 62)) err(`a red or warm colour ${hx}`); }
}

// ---------- render ----------
const GROUND = (y) => `M0 ${f(y)}H64V50A14 14 0 0 1 50 64H14A14 14 0 0 1 0 50Z`;
function art(v, g, col, u) { let defs = '', back = '', body = '', eye = '';
  const [sx, sy] = g.s, r = g.r;
  const hatch = (p, step, colLit, colShade, w) => { let o = ''; for (let y = p.A[1] + step; y < p.L[1] - 0.2; y += step) { const t = (y - p.A[1]) / p.h, xl = p.A[0] - t * p.hb, xr = p.A[0] + t * p.hb, xf = p.A[0] + t * (p.F[0] - p.A[0]);
    o += `<path d="M${f(xl + 0.2)} ${f(y)}H${f(xf)}" stroke="${p.litSide > 0 ? colShade : colLit}" stroke-width="${w}"/><path d="M${f(xf)} ${f(y)}H${f(xr - 0.2)}" stroke="${p.litSide > 0 ? colLit : colShade}" stroke-width="${w}"/>`; } return o; };
  if (v.art === 'guilloche') {
    for (const p of g.ps) body += `<path fill="${c('slate', 3)}" d="${poly(p.tri)}"/>` + hatch(p, 0.85, c('cyan', 11), c('cyan', 7), 0.28) + `<path fill="none" stroke="${c('slate', 12)}" stroke-width="0.5" stroke-linejoin="round" d="${poly(p.tri)}"/>`;
    let ros = ''; for (let k = 0; k < 18; k++) ros += `<ellipse cx="${f(sx)}" cy="${f(sy)}" rx="${f(r * 0.94)}" ry="${f(r * 0.42)}" transform="rotate(${k * 10} ${f(sx)} ${f(sy)})"/>`;
    eye = `<circle cx="${f(sx)}" cy="${f(sy)}" r="${f(r)}" fill="${c('slate', 2)}"/><g fill="none" stroke="${c('cyan', 9)}" stroke-width="0.26">${ros}</g><circle cx="${f(sx)}" cy="${f(sy)}" r="${f(r)}" fill="none" stroke="${c('cyan', 11)}" stroke-width="0.5"/><circle cx="${f(sx + r * 0.12)}" cy="${f(sy)}" r="${f(r * 0.3)}" fill="${c('cyan', 9)}"/><circle cx="${f(sx + r * 0.16)}" cy="${f(sy - r * 0.04)}" r="${f(r * 0.12)}" fill="${c('cyan', 12)}"/>`;
  } else if (v.art === 'opart') {
    for (const p of g.ps) { body += `<path fill="${c('slate', 12)}" d="${poly(p.tri)}"/>`; let y = p.A[1] + 1.2, k = 0;
      while (y < p.L[1] - 0.3) { const t = (y - p.A[1]) / p.h, w = 0.35 + t * 1.1, y2 = Math.min(y + w, p.L[1]), t2 = (y2 - p.A[1]) / p.h;
        body += `<path fill="${c('cyan', 9)}" d="M${P([p.A[0] - t * p.hb, y])}L${P([p.A[0] + t * p.hb, y])}L${P([p.A[0] + t2 * p.hb, y2])}L${P([p.A[0] - t2 * p.hb, y2])}Z"/>`; y = y2 + 0.4 + t * 0.9; k++; } }
    for (let k = 0; k < 7; k++) { const rr = r * (1 - k / 7), dx = (k / 7) * r * 0.28; eye += `<circle cx="${f(sx + dx)}" cy="${f(sy - dx * 0.3)}" r="${f(rr)}" fill="${k % 2 ? c('slate', 1) : c('cyan', 9)}"/>`; }
  } else if (v.art === 'facet') {
    const tones = [c('slate', 12), c('cyan', 12), c('cyan', 11), c('cyan', 8), c('cyan', 6), c('cyan', 5)];
    for (const p of g.ps) { const m = (a, b2, t = 0.5) => [a[0] + (b2[0] - a[0]) * t, a[1] + (b2[1] - a[1]) * t], M1 = m(p.A, p.L), M2 = m(p.A, p.R), Mf = m(p.A, p.F), lit = p.litSide > 0;
      const tris = [[p.A, M1, Mf], [M1, p.L, p.F], [M1, p.F, Mf], [p.A, Mf, M2], [Mf, p.F, p.R], [Mf, p.R, M2]], order = lit ? [4, 5, 3, 1, 0, 2] : [1, 0, 2, 4, 5, 3];
      tris.forEach((t, i) => { body += `<path fill="${tones[order[i]]}" stroke="${tones[order[i]]}" stroke-width="0.15" stroke-linejoin="round" d="${poly(t)}"/>`; }); }
    const N = 8, pts = Array.from({ length: N }, (_, i) => [sx + r * Math.cos((i + 0.5) * 2 * Math.PI / N), sy + r * Math.sin((i + 0.5) * 2 * Math.PI / N)]), ins = pts.map(([x, y]) => [sx + (x - sx) * 0.5, sy + (y - sy) * 0.5]);
    const gt = [c('cyan', 11), c('cyan', 9), c('cyan', 8), c('cyan', 7), c('cyan', 8), c('cyan', 9), c('cyan', 10), c('cyan', 12)];
    pts.forEach((q, i) => { const q2 = pts[(i + 1) % N], i1 = ins[i], i2 = ins[(i + 1) % N]; eye += `<path fill="${gt[i]}" stroke="${gt[i]}" stroke-width="0.12" d="${poly([q, q2, i2, i1])}"/>`; });
    eye += `<path fill="${c('cyan', 10)}" d="${poly(ins)}"/><path fill="${c('slate', 1)}" d="${poly(ins.map(([x, y]) => [sx + (x - sx) * 0.55 + r * 0.08, sy + (y - sy) * 0.55]))}"/>`;
  } else if (v.art === 'albers') {
    back = `<rect x="6" y="8" width="52" height="52" rx="10" fill="${c('cyan', 2)}"/><rect x="12" y="16" width="40" height="40" rx="7" fill="${c('cyan', 3)}"/><rect x="18" y="24" width="28" height="28" rx="5" fill="${c('cyan', 4)}"/>`;
    for (const p of g.ps) body += `<path fill="${c('slate', 12)}" d="${poly(p.lit)}"/><path fill="${c('slate', 10)}" d="${poly(p.shade)}"/>`;
    eye = eyes.almond(g.s, r, col);
  } else if (v.art === 'paper') {
    const dune = (y0, amp, fill) => `<path fill="${c('cyan', 1)}" d="M0 ${f(y0 + 0.9)}C16 ${f(y0 - amp + 0.9)} 30 ${f(y0 + amp + 0.9)} 64 ${f(y0 + 0.9)}V50A14 14 0 0 1 50 64H14A14 14 0 0 1 0 50Z"/><path fill="${fill}" d="M0 ${f(y0)}C16 ${f(y0 - amp)} 30 ${f(y0 + amp)} 64 ${f(y0)}V50A14 14 0 0 1 50 64H14A14 14 0 0 1 0 50Z"/>`;
    back = dune(g.horizon - 3, 2.2, c('cyan', 3)) + dune(g.horizon + 2, 1.6, c('cyan', 4)) + dune(g.horizon + 7, 1.2, c('cyan', 5));
    for (const p of g.ps) body += `<path fill="${c('slate', 1)}" d="${poly(p.tri.map(([x, y]) => [x + 0.9, y + 0.9]))}"/><path fill="${c('slate', 12)}" d="${poly(p.lit)}"/><path fill="${c('slate', 10)}" d="${poly(p.shade)}"/>`;
    for (const [k, fill] of [[1, c('cyan', 11)], [0.78, c('cyan', 9)], [0.56, c('cyan', 7)]]) eye += `<circle cx="${f(sx + 0.6)}" cy="${f(sy + 0.6)}" r="${f(r * k)}" fill="${c('cyan', 1)}"/><circle cx="${f(sx)}" cy="${f(sy)}" r="${f(r * k)}" fill="${fill}"/>`;
    eye += `<circle cx="${f(sx + r * 0.1)}" cy="${f(sy)}" r="${f(r * 0.24)}" fill="${c('cyan', 12)}"/>`;
  }
  if (v.art === 'paper2') { const o = v.paper || {}, T = o.slate ? (k) => c('slate', k) : (k) => c('cyan', k), dark = o.slate ? c('slate', 1) : c('cyan', 1);
    if (o.frame) [[3, T(3)], [6, T(4)], [9, T(2)]].forEach(([inset, col2]) => { back += `<rect x="${inset + 0.8}" y="${inset + 0.8}" width="${64 - 2 * inset}" height="${64 - 2 * inset}" rx="${14 - inset}" fill="${dark}"/><rect x="${inset}" y="${inset}" width="${64 - 2 * inset}" height="${64 - 2 * inset}" rx="${14 - inset}" fill="${col2}"/>`; });
    const nd = o.dunes || 3, base0 = o.dawn ? 6 : 3;
    for (let k = 0; k < nd; k++) { const y0 = g.horizon - 4 + k * (12 / nd), amp = 2.4 - k * 0.3, fill = T(Math.min(11, base0 + k));
      const d0 = (dy) => `M0 ${f(y0 + dy)}C16 ${f(y0 - amp + dy)} 34 ${f(y0 + amp + dy)} 64 ${f(y0 - 0.6 + dy)}V50A14 14 0 0 1 50 64H14A14 14 0 0 1 0 50Z`; back += `<path fill="${dark}" d="${d0(0.9)}"/><path fill="${fill}" d="${d0(0)}"/>`; }
    for (const p of g.ps) { const inner = [[p.L[0] + p.hb * 0.28, p.L[1]], [p.A[0], p.A[1] + p.h * 0.28], [p.R[0] - p.hb * 0.28, p.L[1]]], innerF = [p.A[0] + (p.F[0] - p.A[0]) * 0.72, p.L[1]];
      body += `<path fill="${dark}" d="${poly(p.tri.map(([x, y]) => [x + 1, y]))}"/><path fill="${o.dawn ? WHITE : c('slate', 12)}" d="${poly(p.lit)}"/><path fill="${c('slate', 10)}" d="${poly(p.shade)}"/>`;
      const il = p.litSide > 0 ? [inner[1], innerF, inner[2]] : [inner[0], innerF, inner[1]], is = p.litSide > 0 ? [inner[0], innerF, inner[1]] : [inner[1], innerF, inner[2]];
      body += `<path fill="${c('slate', 8)}" d="${poly(inner.map(([x, y]) => [x + 0.7, y]))}"/><path fill="${o.dawn ? c('cyan', 12) : c('slate', 11)}" d="${poly(il)}"/><path fill="${c('slate', 9)}" d="${poly(is)}"/>`; }
    const nds = o.discs || 3, sunCol = o.twotone ? `url(#eyel${u})` : c('cyan', 9);
    if (o.twotone) defs += `<linearGradient id="eyel${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c('cyan', 12)}"/><stop offset="1" stop-color="${c('cyan', 7)}"/></linearGradient>`;
    const R0 = r - 0.8, er = R0 * (1 - (nds - 1) * 0.11); for (let k = 0; k < nds; k++) { const rr = er * (1 + (nds - 1 - k) * 0.11 / (1 - (nds - 1) * 0.11)), _chk = rr + 0.7 > r + 0.01 ? (() => { throw new Error(`twin ${v.id}: a paper disc leaves the eye circle`); })() : 0, fill = c('cyan', Math.max(4, 8 - (nds - 1 - k))); if (k < nds - 1) eye += `<circle cx="${f(sx + 0.7)}" cy="${f(sy + 0.7)}" r="${f(rr)}" fill="${dark}"/><circle cx="${f(sx)}" cy="${f(sy)}" r="${f(rr)}" fill="${fill}"/>`; }
    eye += `<circle cx="${f(sx + 0.7)}" cy="${f(sy + 0.7)}" r="${f(er)}" fill="${dark}"/>` + eyeX(v.eyeP, g.s, er, sunCol);
  }
  if (v.art === 'facet2') { const o = v.facet || {}, tones = o.slate ? [c('slate', 12), c('slate', 11), c('cyan', 11), c('slate', 9), c('slate', 7), c('slate', 5)] : o.dawn ? [WHITE, c('cyan', 12), c('cyan', 11), c('cyan', 9), c('cyan', 8), c('cyan', 7)] : [c('slate', 12), c('cyan', 12), c('cyan', 11), c('cyan', 8), c('cyan', 6), c('cyan', 5)];
    if (o.dawn) back += `<rect width="64" height="64" rx="14" fill="${c('cyan', 3)}"/>`;
    for (const p of g.ps) { const m = (a, b2, t = 0.5) => [a[0] + (b2[0] - a[0]) * t, a[1] + (b2[1] - a[1]) * t];
      const faces = [[p.L, p.F, p.A], [p.A, p.F, p.R]]; const lit = p.litSide > 0;
      faces.forEach((tri, fi) => { const isLit = lit ? fi === 1 : fi === 0, depth = o.fine ? 2 : 1;
        const split = (t, d) => { if (d === 0) return [t]; const [a, b2, cc] = t, ab = m(a, b2), bc = m(b2, cc), ca = m(cc, a); return [[a, ab, ca], [ab, b2, bc], [ca, bc, cc], [ab, bc, ca]].flatMap((x) => split(x, d - 1)); };
        split(tri, depth).forEach((t, i) => { const tone = tones[(isLit ? 0 : 3) + ((i * 7 + fi) % 3)]; body += `<path fill="${tone}" stroke="${tone}" stroke-width="0.12" stroke-linejoin="round" d="${poly(t)}"/>`; }); }); }
    eye = eyeX(v.eyeP, g.s, r, c('cyan', 9));
  }
  return { defs, back, body, eye }; }
function render(v, mem, opts = {}) {
  const g = twin(v.geo), col = v.pal, u = `${v.id}${mem.id}${opts.flat ? 'f' : ''}`; let defs = '', back = '', body = '', eye = '';
  const isArt = v.art && !opts.flat, grad = v.faces === 'grad' && !opts.flat, gc = { tile: [c('slate', 1), c('cyan', 3)], lit: [c('slate', 12), c('cyan', 12)], shade: [c('cyan', 8), c('cyan', 5)], ...(v.grad || {}) };
  const lin = (id, [a, b2]) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b2}"/></linearGradient>`;
  if (v.seal) { back += `<circle cx="32" cy="32" r="21.5" fill="none" stroke="${col.shade}" stroke-width="1.6"/>`; for (const p of g.ps) for (const q of p.tri) if (Math.hypot(q[0] - 32, q[1] - 32) > 21.5 - 2) throw new Error(`twin ${v.id}: a pyramid crosses the seal`); }
  if (v.ground === 'flat') back += `<path fill="${c('slate', 3)}" d="${GROUND(g.horizon)}"/>`;
  if (v.ground === 'bands') { [c('cyan', 3), c('cyan', 2), c('slate', 2)].forEach((col2, i) => { back += `<path fill="${col2}" d="${GROUND(g.horizon + i * 3)}"/>`; }); }
  if (v.ground === 'grad' || v.groundCols) { defs += lin(`gr${u}`, v.groundCols || [c('cyan', 4), c('slate', 1)]); back += `<path fill="url(#gr${u})" d="${GROUND(g.horizon)}"/>`; }
  if (v.horizon) back += `<path d="M6 ${f(g.horizon)}H58" stroke="${col.shade}" stroke-width="1"/>`;
  if (v.contact) for (const [k, col2] of [[1.5, c('cyan', 3)], [1.1, c('cyan', 2)], [0.7, c('slate', 1)]]) back += `<ellipse cx="32" cy="${f(g.horizon + 2.2)}" rx="${f(g.r * k)}" ry="${f(g.r * k * 0.18)}" fill="${col2}"/>`;
  if (v.engraved) for (const dy of (v.hLines || [2.2, 4])) back += `<path d="M10 ${f(g.horizon + dy)}H54" stroke="${col.shade}" stroke-width="0.35"/>`;
  if (v.paperFrame) [[3, c('cyan', 3)], [6, c('cyan', 4)]].forEach(([ins, col2]) => { back += `<rect x="${ins + 0.8}" y="${ins + 0.8}" width="${64 - 2 * ins}" height="${64 - 2 * ins}" rx="${14 - ins}" fill="${c('slate', 1)}"/><rect x="${ins}" y="${ins}" width="${64 - 2 * ins}" height="${64 - 2 * ins}" rx="${14 - ins}" fill="${col2}"/>`; });
  if (v.paperish) { (v.paperBands || [[c('cyan', 3), 0], [c('cyan', 4), 3], [c('cyan', 5), 6]]).forEach(([col2, dy]) => { back += `<path fill="${c('slate', 1)}" d="${GROUND(g.horizon + dy + (v.shadowOff || 0.8))}"/><path fill="${col2}" d="${GROUND(g.horizon + dy)}"/>`; }); }
  if (v.horizon2) back += `<path d="M10 ${f(g.horizon + 2.6)}H54" stroke="${col.shade}" stroke-width="0.5"/>`;
  if (isArt) { const a = art(v, g, col, u); defs += a.defs; back += a.back; body = a.body; eye = a.eye; }
  else {
    for (const p of g.ps) {
      if (v.faces === 'mono') body += `<path fill="${col.mono}" d="${poly(p.tri)}"/>`;
      else if (v.faces === 'outline') body += `<path fill="none" stroke="${col.lit}" stroke-width="1.8" stroke-linejoin="round" d="${poly(p.tri)}M${P(p.A)}L${P(p.F)}"/>`;
      else if (grad) { defs += lin(`l${u}${p.litSide}`, gc.lit) + lin(`s${u}${p.litSide}`, gc.shade); body += `<path fill="url(#l${u}${p.litSide})" d="${poly(p.lit)}"/><path fill="url(#s${u}${p.litSide})" d="${poly(p.shade)}"/>`;
        if (v.ridge) body += `<path d="M${P(p.A)}L${P(p.F)}" stroke="${c('cyan', 12)}" stroke-width="0.45"/>`; }
      else if (v.faces === 'steps') { const k5 = 5; body += `<path fill="${col.shade}" d="${poly(p.tri)}"/>`;
        for (let k = 0; k < k5; k++) { const y0 = p.L[1] - (p.h * k) / k5, y1 = p.L[1] - (p.h * (k + 1)) / k5, t0 = k / k5, t1 = (k + 1) / k5, xf = (t) => p.F[0] + t * (p.A[0] - p.F[0]), edge = (t) => (p.litSide > 0 ? p.R[0] - t * p.hb : p.L[0] + t * p.hb);
          body += `<path fill="${k % 2 === 0 ? col.lit : c('slate', 10)}" d="M${P([xf(t0), y0])}L${P([edge(t0), y0])}L${P([edge(t1), y1])}L${P([xf(t1), y1])}Z"/>`; } }
      else { if (v.paperish) body += `<path fill="${c('slate', 1)}" d="${poly(p.tri.map(([x, y]) => [x + (v.shadowOff ? v.shadowOff + 0.1 : 0.9), y]))}"/>`; body += `<path fill="${col.lit}" d="${poly(p.lit)}"/><path fill="${col.shade}" d="${poly(p.shade)}"/>`;
        if (v.paperPyr) { const inner = [[p.L[0] + p.hb * 0.28, p.L[1]], [p.A[0], p.A[1] + p.h * 0.28], [p.R[0] - p.hb * 0.28, p.L[1]]], iF = [p.A[0] + (p.F[0] - p.A[0]) * 0.72, p.L[1]], il = p.litSide > 0 ? [inner[1], iF, inner[2]] : [inner[0], iF, inner[1]], is = p.litSide > 0 ? [inner[0], iF, inner[1]] : [inner[1], iF, inner[2]];
          body += `<path fill="${c('slate', 8)}" d="${poly(inner.map(([x, y]) => [x + 0.7, y]))}"/><path fill="${c('slate', 11)}" d="${poly(il)}"/><path fill="${c('slate', 9)}" d="${poly(is)}"/>`; } }
      if (v.engraved && !opts.flat) for (let y = p.A[1] + 1; y < p.L[1] - 0.3; y += (v.engStep || 0.8)) { const t = (y - p.A[1]) / p.h, xs = [p.A[0] - t * p.hb, p.A[0] + t * (p.F[0] - p.A[0]), p.A[0] + t * p.hb]; const [x0, x1] = p.litSide > 0 ? [xs[0] + 0.15, xs[1]] : [xs[1], xs[2] - 0.15]; body += `<path d="M${f(x0)} ${f(y)}H${f(x1)}" stroke="${c('slate', 9)}" stroke-width="${v.engW || 0.22}"/>`;
        if (v.engBoth) { const [y0, y1] = p.litSide > 0 ? [xs[1], xs[2] - 0.15] : [xs[0] + 0.15, xs[1]]; body += `<path d="M${f(y0)} ${f(y)}H${f(y1)}" stroke="${c('slate', 10)}" stroke-width="0.14"/>`; } }
      if (v.edge && !opts.flat) { const e1 = p.litSide > 0 ? [p.A, p.R] : [p.L, p.A]; body += `<path d="M${P(e1[0])}L${P(e1[1])}" stroke="${c('cyan', 12)}" stroke-width="${v.edgeW || 0.55}" stroke-linecap="round"/><path d="M${P(p.A)}L${P(p.F)}" stroke="${c('cyan', 12)}" stroke-width="0.3"/>`; }
    }
    let sun = col.sun;
    if (grad && !(v.night && v.shade?.lin)) { const st = v.eyeStops || (v.shade?.stops || [c('cyan', 10), c('cyan', 8)]);
      defs += `<radialGradient id="eyeg${u}" cx="0.4" cy="0.35" r="0.75">${st.map((x, i) => `<stop offset="${f(i / (st.length - 1))}" stop-color="${x}"/>`).join('')}</radialGradient>`; sun = `url(#eyeg${u})`; }
    else if (v.shade?.lin && !opts.flat) { if (grad) {} defs += `<linearGradient id="eyel${u}" x1="0" y1="0" x2="${v.linH ? 1 : 0}" y2="${v.linH ? 0 : 1}"><stop offset="0" stop-color="${v.shade.lin[0]}"/><stop offset="1" stop-color="${v.shade.lin[1]}"/></linearGradient>`; sun = `url(#eyel${u})`; }
    eye = v.eyeP ? eyeX(v.eyeP, g.s, g.r, sun) : eyes[v.eye](g.s, g.r, { ...col, sun });
    if (v.rosette && !opts.flat) { let ros = ''; for (let k = 0; k < 12; k++) ros += `<ellipse cx="${f(g.s[0])}" cy="${f(g.s[1])}" rx="${f(g.r * 0.93)}" ry="${f(g.r * 0.4)}" transform="rotate(${k * 15} ${f(g.s[0])} ${f(g.s[1])})"/>`; eye = eye.replace(/(<path fill="url\(#eyel[^"]+\)" d="[^"]+"\/>)/, `$1<g fill="none" stroke="${c('cyan', 8)}" stroke-width="0.18">${ros}</g>`); }
    if (v.spec && grad) eye += `<circle cx="${f(g.s[0] - g.r * 0.45)}" cy="${f(g.s[1] - g.r * 0.5)}" r="${f(g.r * 0.12)}" fill="${WHITE}"/>`;
  }
  if (grad) defs += lin(`t${u}`, gc.tile);
  const tile = grad ? `url(#t${u})` : col.tile;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${defs ? `<defs>${defs}</defs>` : ''}<rect width="64" height="64" rx="14" fill="${tile}"/>${back}${body}${eye}${mem.el(g, col, opts)}</svg>`;
  check(`${v.id}-${mem.id}`, g, svg);
  // the eye must stand out from its tile (WCAG 1.4.11 non-text contrast, 3:1), for every shade, at every size
  const tileHex = grad ? gc.tile[0] : col.tile; if (v.group !== 'removed' && /^#/.test(tileHex) && /^#/.test(col.sun) && ratio(col.sun, tileHex) < 3) throw new Error(`twin ${v.id}: eye contrast ${f(ratio(col.sun, tileHex))}:1 is under 3:1`);
  return svg;
}
// favicon 16: pixel pyramids (Giza widening, symmetric), an eye sprite per treatment, product sprite; checked like round 4
const E16 = { almond: [' CCCC ', 'CCCCCC', 'C....C', 'CC.HCC', 'CCCCCC', ' CCCC '], pupil: [' CCCC ', 'CCCCCC', 'CCC..C', 'CCC..C', 'CCCCCC', ' CCCC '],
  ring: [' CCCC ', 'C....C', 'C..C.C', 'C..C.C', 'C....C', ' CCCC '], cere: [' CCCC ', 'C....C', 'C..H.C', 'C.CCCC', 'CC.CCC', ' CCCC '], brow: ['  CCCC', 'CCCCCC', 'CCC..C', 'CCC..C', 'CCCCCC', ' CCCC '] };
const B16 = { eye: null, live: null, agent: ['WWW', 'W.W', 'WWW'], kit: ['KKK', '   ', 'KKK'] };
const CORNERS = [[0, 0], [0, 1], [0, 14], [0, 15], [1, 0], [1, 15], [14, 0], [14, 15], [15, 0], [15, 1], [15, 14], [15, 15]];
function fav16(v, mem) {
  const g = Array.from({ length: 16 }, () => Array(16).fill('.')), own = Array.from({ length: 16 }, () => Array(16).fill('')), err = (m) => { throw new Error(`twin ${v.id}-${mem.id} 16 px: ${m}`); };
  for (const [y, x] of CORNERS) g[y][x] = ' ';
  const put = (y, x, ch, who) => { if (g[y]?.[x] !== '.' || own[y][x]) err(`${who} lands on something at ${y},${x}`); g[y][x] = ch; own[y][x] = who; };
  const rows = 5, base = 13;
  for (const [ax, lit] of [[3, 1], [12, -1]]) for (let j = 0; j < rows; j++) { const h = Math.round(j / TAN), y = base - rows + 1 + j;
    for (let x = ax - h; x <= ax + h; x++) put(y, x, v.faces === 'mono' || v.faces === 'outline' ? 'W' : (lit > 0 ? x >= ax : x <= ax) ? 'W' : 'M', 'p' + ax); }
  E16[v.e16].forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== ' ') put(2 + j, 5 + i, ch, 'eye'); }));
  if (B16[mem.id]) B16[mem.id].forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== ' ') put(2 + j, 13 + i, ch, 'badge'); }));
  if (mem.id === 'live') for (const y of [2, 3]) { put(y, 3, v.pal === BLUE ? 'K' : 'C', 'badge'); put(y, 12, v.pal === BLUE ? 'K' : 'C', 'badge'); }
  const cells = (who) => own.flatMap((r, y) => r.flatMap((o, x) => (o === who ? [[y, x]] : []))), gap = (A, B) => Math.min(...A.flatMap(([y, x]) => B.map(([q, w]) => Math.max(Math.abs(y - q), Math.abs(x - w)))));
  const L = cells('p3'), R = cells('p12'); if (!L.every(([y, x]) => own[y][15 - x] === 'p12')) err('pyramids not mirrored');
  if (gap(cells('eye'), [...L, ...R]) < 2) err('eye touches a pyramid'); const B = cells('badge'); if (B.length && gap(B, [...L, ...R, ...cells('eye')]) < 2) err('badge touches the mark');
  let rects = ''; g.forEach((row, y) => { for (let x = 0; x < 16;) { let e = x; while (e < 16 && row[e] === row[x]) e++; if (row[x] !== ' ') rects += `<rect x="${x}" y="${y}" width="${e - x}" height="1" fill="${v.pal.px[row[x]]}"/>`; x = e; } });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">${rects}</svg>`;
}

// ---------- logo kit: everything one mark needs to ship (read by rollout.mjs) ----------
// usage: node gen-twin.mjs <tools dir> <repo root> --kit <num>  ->  packages/eagle-ui/logo/marks/twin-r3-n<num>/
// ---------- Eagle Live options on #46 (Tyler 12-14 ~19:00Z: "New logo for eagle live send options"; no red) ----------
// usage: node gen-twin.mjs <tools dir> <repo root> --live  ->  pages/eagle-ui/live-marks/
// the Eagle Live elements (round 1 L1-L6, round 2 L7-L12) and their 16 px pixels, shared by --live and --kit
function liveDefs() {
  const v = V.find((x) => x.num === 46), g0 = twin(v.geo), [sx, sy] = g0.s, r0 = g0.r;
  const ring = (rr, w, col, a0 = -180, a1 = 180) => { const pt = (a) => [sx + rr * Math.cos(a * Math.PI / 180), sy + rr * Math.sin(a * Math.PI / 180)];
    return Math.abs(a1 - a0) >= 360 ? `<circle cx="${f(sx)}" cy="${f(sy)}" r="${f(rr)}" fill="none" stroke="${col}" stroke-width="${w}"/>` : `<path d="M${P(pt(a0))}A${f(rr)} ${f(rr)} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${P(pt(a1))}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; };
  const clear = (pts, id) => { for (const q of pts) for (const p of g0.ps) if (triClear(q, p.tri, 0) < 1.5) throw new Error(`live ${id}: element within 1.5 of a pyramid`); };
  const arcPts = (rr, a0, a1) => Array.from({ length: 9 }, (_, i) => { const a = (a0 + (a1 - a0) * i / 8) * Math.PI / 180; return [sx + rr * Math.cos(a), sy + rr * Math.sin(a)]; });
  const LIVE = [
    { id: 'L1', name: 'Pulse rings', note: 'Two blue pulse rings around the eye: the inner one whole, the outer one rising above the peaks.', el: () => { clear(arcPts(r0 + 2.3, -180, 180).filter((q) => q[1] < sy), 'L1'); clear(arcPts(r0 + 4.6, -165, -15), 'L1');
      return ring(r0 + 2.3, 0.8, c('cyan', 11)) + ring(r0 + 4.6, 0.6, c('cyan', 9), -165, -15); }, px: 'ring' },
    { id: 'L2', name: 'Broadcast arcs', note: 'Two broadcast arcs on each side of the eye, as the round-4 Eagle Live, now on #46.', el: () => MEMBERS[1].el(g0, { live: c('cyan', 11) }), px: 'arcs' },
    { id: 'L3', name: 'Waveform', note: 'A voice waveform of blue bars under the horizon: the call is live.', el: () => { const ys = g0.horizon + 5.4, hs = [1, 2.2, 3.4, 2.6, 4.4, 3, 4.4, 2.6, 3.4, 2.2, 1]; return hs.map((h, i) => { const x = 32 + (i - 5) * 2.4; return `<rect x="${f(x - 0.6)}" y="${f(ys)}" width="1.2" height="${f(h)}" rx="0.6" fill="${i === 5 ? c('cyan', 11) : c('cyan', 9)}"/>`; }).join(''); }, px: 'wave' },
    { id: 'L4', name: 'Soft-blue live dot', note: 'A soft-blue live dot with a thin ring, top right, where a recording light would sit, in the official blue instead of red.', el: () => `<circle cx="53" cy="11" r="6.5" fill="${c('cyan', 3)}"/><circle cx="53" cy="11" r="6.5" fill="none" stroke="${c('cyan', 9)}" stroke-width="0.8"/><circle cx="53" cy="11" r="3.6" fill="${c('cyan', 11)}"/>`, px: 'dot' },
    { id: 'L5', name: 'Prompter lines', note: 'Three teleprompter lines under the horizon, the current line in blue: Eagle Live is a prompter.', el: () => { const y0 = g0.horizon + 5.6; return [[22, c('slate', 9)], [30, c('cyan', 10)], [16, c('slate', 9)]].map(([w, col2], i) => `<rect x="${f(32 - w / 2)}" y="${f(y0 + i * 2.6)}" width="${w}" height="1.3" rx="0.65" fill="${col2}"/>`).join(''); }, px: 'lines' },
    { id: 'L6', name: 'Lens iris', note: 'The eye becomes a camera lens: six aperture blades close around the pupil.', el: () => { const ir = r0 * 0.3, cx = sx + r0 * 0.2 * Math.cos(-12 * Math.PI / 180), cy = sy; let o = '';
      const hex = Array.from({ length: 6 }, (_, k) => { const a = (k * 60 + 15) * Math.PI / 180; return [cx + ir * 0.55 * Math.cos(a), cy + ir * 0.55 * Math.sin(a)]; });
      for (let k = 0; k < 6; k++) { const a = (k * 60 + 15) * Math.PI / 180, q = hex[k], e = [cx + ir * Math.cos(a + 0.9), cy + ir * Math.sin(a + 0.9)]; o += `<path d="M${P(q)}L${P(e)}" stroke="${c('slate', 1)}" stroke-width="0.35"/>`; }
      return o + `<path fill="${c('slate', 1)}" d="${poly(hex)}"/>`; }, px: 'lens' },
  ];
  // round 2 (Tyler 12-14 ~19:08Z: "could we do a different thing than the two things above the eyes"): nothing above the eye
  // unless it is a full ring; never two marks above the eye; no red
  const E = v.eyeP, tilt = (E.tilt || 0) * Math.PI / 180, pdx = (E.dx || 0) * r0, pc = [sx + pdx * Math.cos(tilt), sy + pdx * Math.sin(tilt)];
  const LIVE2 = [
    { id: 'L7', name: 'Full ring', note: 'One thin full ring around the eye, the whole circle, nothing else above it.', el: () => { clear(arcPts(r0 + 2, -180, 180), 'L7'); return ring(r0 + 2, 0.6, c('cyan', 11)); }, px: 'none' },
    { id: 'L8', name: 'Side signal', note: 'One signal arc on the outer side of each pyramid, facing out, level with the stone: the call carries left and right.', el: () => {
      const y = g0.horizon - 13, T = Math.tan(GIZA * Math.PI / 180), A = (edge, sgn) => { const x0 = edge + sgn * 3.8, pts = [[x0, y - 2.4], [x0 + sgn * 1.2, y], [x0, y + 2.4]]; clear(pts, 'L8');
        return `<path d="M${P(pts[0])}Q${P([x0 + sgn * 2.2, y])} ${P(pts[2])}" fill="none" stroke="${c('cyan', 11)}" stroke-width="0.9" stroke-linecap="round"/>`; };
      return A(g0.ps[0].L[0] + 13 / T, -1) + A(g0.ps[1].R[0] - 13 / T, 1); }, px: 'side' },
    { id: 'L9', name: 'Voice waveform', note: 'A symmetric voice waveform under the horizon, the centre bar brightest: the call is live.', el: (_g, _c, o = {}) => { const ys = g0.horizon + 5.4;
      // small sizes (32 px flat): seven thicker bars of the same waveform, so it still reads (Tyler picked L9, 12-14)
      if (o.flat) { const hs = [1.6, 3.2, 4.4, 5.6, 4.4, 3.2, 1.6]; return hs.map((h, i) => { const x = 32 + (i - 3) * 3.4; return `<rect x="${f(x - 1)}" y="${f(ys + (5.6 - h) / 2)}" width="2" height="${f(h)}" rx="1" fill="${i === 3 ? c('cyan', 12) : c('cyan', 9)}"/>`; }).join(''); }
      const hs = [0.8, 1.6, 2.8, 4, 2.4, 4.8, 2.4, 4, 2.8, 1.6, 0.8]; return hs.map((h, i) => { const x = 32 + (i - 5) * 2.2; return `<rect x="${f(x - 0.55)}" y="${f(ys + (4.8 - h) / 2)}" width="1.1" height="${f(h)}" rx="0.55" fill="${i === 5 ? c('cyan', 12) : c('cyan', 9)}"/>`; }).join(''); }, px: 'wave' },
    { id: 'L10', name: 'Live halo', note: 'A thin blue line runs around the tile edge, like an on-air frame; the mark itself is untouched.', el: () => `<rect x="1.2" y="1.2" width="61.6" height="61.6" rx="12.8" fill="none" stroke="${c('cyan', 9)}" stroke-width="1.2"/>`, px: 'halo' },
    { id: 'L11', name: 'Live bar', note: 'A short progress bar along the bottom of the tile, two-thirds lit: Eagle Live is running.', el: () => `<rect x="16" y="57" width="32" height="1.8" rx="0.9" fill="${c('cyan', 4)}"/><rect x="16" y="57" width="21" height="1.8" rx="0.9" fill="${c('cyan', 11)}"/>`, px: 'bar' },
    { id: 'L12', name: 'Record pupil', note: 'The pupil becomes a record light: a blue ring with a bright centre, inside the eye.', el: () => `<circle cx="${f(pc[0])}" cy="${f(pc[1])}" r="${f(r0 * 0.3)}" fill="${c('slate', 1)}" stroke="${c('cyan', 12)}" stroke-width="0.8"/><circle cx="${f(pc[0])}" cy="${f(pc[1])}" r="${f(r0 * 0.14)}" fill="${c('cyan', 10)}"/>`, px: 'rec' },
  ];
  // 16 px: the #46 Eagle Eye pixel grid plus each option's own pixels (checked: nothing lands on the mark)
  const base16 = fav16(v, MEMBERS[0]);
  const px16 = (kind) => { const g = [...base16.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="1" fill="([^"]+)"\/>/g)];
    const occ = new Set(); g.forEach((m) => { for (let i = 0; i < +m[3]; i++) if (m[4] !== v.pal.px['.']) occ.add(`${+m[1] + i},${m[2]}`); });
    const add = { none: [], side: [[0, 7], [0, 8], [15, 7], [15, 8]], halo: [[2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [8, 0], [9, 0], [10, 0], [11, 0], [12, 0], [13, 0]], bar: [[4, 15], [5, 15], [6, 15], [7, 15], [8, 15], [9, 15], [10, 15], [11, 15]], rec: [], ring: [[4, 1], [11, 1], [3, 3], [12, 3]], arcs: [[3, 2], [3, 3], [12, 2], [12, 3]], wave: [[3, 15], [5, 15], [5, 14], [7, 14], [7, 15], [8, 14], [8, 15], [10, 14], [10, 15], [12, 15]], dot: [[13, 2], [14, 2], [13, 3], [14, 3]], lines: [[5, 14], [6, 14], [7, 14], [8, 14], [9, 14], [10, 14]], lens: [] }[kind];
    let extra = ''; for (const [x, y] of add) { for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if (occ.has(`${x + dx},${y + dy}`) && !(kind === 'wave' || kind === 'lines' || kind === 'halo' || kind === 'bar')) throw new Error(`live 16 px ${kind}: touches the mark at ${x},${y}`); extra += `<rect x="${x}" y="${y}" width="1" height="1" fill="${c('cyan', 11)}"/>`; }
    if (kind === 'lens') extra += `<rect x="8" y="4" width="1" height="1" fill="${c('slate', 1)}"/>`;
    return base16.replace('</svg>', extra + '</svg>'); };
  return { v, LIVE, LIVE2, px16 };
}
if (flag === '--live') { const ROUND = kitNum === '2' ? 2 : 1;
  const { v, LIVE, LIVE2, px16 } = liveDefs();
  const LIVE_USE = ROUND === 2 ? LIVE2 : LIVE;
  const dir = path.join(root, 'pages/eagle-ui/live-marks', ROUND === 2 ? 'r2' : ''); fs.mkdirSync(dir, { recursive: true }); for (const L of (ROUND === 2 ? LIVE2 : LIVE)) fs.rmSync(path.join(dir, L.id), { recursive: true, force: true });
  const png = (svg, px) => sharp(Buffer.from(svg), { density: 72 * px / 64 }).resize(px, px).png().toBuffer();
  const light = (svg) => svg.replace(/<rect width="64" height="64" rx="14" fill="[^"]+"\/>/, `<rect width="64" height="64" rx="14" fill="${c('slate', 2, false)}"/>`).replaceAll(`fill="${c('slate', 12)}"`, `fill="${c('slate', 12, false)}"`).replaceAll(`fill="${c('slate', 11)}"`, `fill="${c('slate', 9, false)}"`).replaceAll(`stroke="${c('slate', 9)}"`, `stroke="${c('slate', 8, false)}"`).replaceAll(`stroke="${c('slate', 11)}"`, `stroke="${c('slate', 9, false)}"`);
  const out = []; const evd = '/home/chief-of-staff/evidence/clear-sky-1214/live-marks'; fs.mkdirSync(evd, { recursive: true });
  for (const L of LIVE_USE) { const mem = { id: 'live-' + L.id, name: 'Eagle Live', el: L.el };
    const hero = render(v, mem), flat = render(v, mem, { flat: true }), f16 = px16(L.px), d = path.join(dir, L.id); fs.mkdirSync(d);
    const files = { 'icon-dark.svg': hero, 'icon-light.svg': light(hero), 'favicon-32.svg': flat, 'favicon-16.svg': f16 };
    for (const [n, x] of Object.entries(files)) fs.writeFileSync(path.join(d, n), x + '\n');
    const rast = { '512-dark': await png(hero, 512), '512-light': await png(light(hero), 512), '192-dark': await png(hero, 192), '192-light': await png(light(hero), 192), '32': await png(flat, 32), '16': await sharp(Buffer.from(f16), { density: 72 }).resize(16, 16, { kernel: 'nearest' }).png().toBuffer() };
    for (const [n, b] of Object.entries(rast)) { fs.writeFileSync(path.join(d, `${L.id}-${n}.png`), b); fs.writeFileSync(path.join(evd, `${L.id}-${n}.png`), b); }
    out.push({ id: L.id, name: L.name, note: L.note, files: Object.fromEntries(Object.keys(rast).map((n) => [n, `${L.id}/${L.id}-${n}.png`])) }); }
  fs.writeFileSync(path.join(dir, 'live-marks.json'), JSON.stringify({ run: ROUND === 2 ? 'Eagle Live options round 2 on #46 (live-marks-r2): nothing above the eye' : 'Eagle Live options on #46 (live-marks-r1)', base: 'twin-r3/n46', rule: 'no red; each option one live element; R-07/R-08 checked', options: out }, null, 1) + '\n');
  // contact sheet: all six side by side, labelled (dark 192, light 192, 32 and 16 at real size and enlarged)
  const font = req('fontkit').openSync(path.resolve(toolsDir, 'node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.ttf'));
  const word = (text, size) => { const run = font.layout(text), sc = size / font.unitsPerEm; let x = 0, dd = ''; run.glyphs.forEach((gl, i) => { dd += gl.path.scale(sc, -sc).translate(x, 0).toSVG(); x += run.positions[i].xAdvance * sc - 0.02 * size; }); return dd; };
  const comps = []; const CW = 300;
  for (const [i, L] of LIVE_USE.entries()) { const x = 20 + i * CW, b = (n) => fs.readFileSync(path.join(dir, L.id, `${L.id}-${n}.png`));
    comps.push({ input: b('192-dark'), left: x, top: 90 }, { input: b('192-light'), left: x, top: 300 }, { input: b('32'), left: x, top: 512 }, { input: b('16'), left: x + 48, top: 520 },
      { input: await sharp(b('32')).resize(96, 96, { kernel: 'nearest' }).toBuffer(), left: x + 90, top: 510 }, { input: await sharp(b('16')).resize(96, 96, { kernel: 'nearest' }).toBuffer(), left: x + 196, top: 510 }); }
  const labels = LIVE_USE.map((L, i) => `<path fill="${c('slate', 12)}" transform="translate(${20 + i * CW} 60)" d="${word(`${L.id}  ${L.name}`, 26)}"/>`).join('');
  const W2 = 20 + LIVE_USE.length * CW, H2 = 630;
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W2}" height="${H2}"><rect width="${W2}" height="${H2}" fill="${c('slate', 2)}"/>${labels}<path fill="${c('slate', 11)}" transform="translate(20 ${H2 - 10})" d="${word((ROUND === 2 ? 'Round 2: nothing above the eye. ' : '') + 'Eagle Live options on #46 (39 engraved). No red. Rows: app icon dark, app icon light, favicon 32 and 16 (real size, then enlarged).', 16)}"/></svg>`);
  const sheet = await sharp(bg).composite(comps).png().toBuffer(); const sn = ROUND === 2 ? 'live-marks-r2-sheet.png' : 'live-marks-sheet.png'; fs.writeFileSync(path.join(dir, sn), sheet); fs.writeFileSync(path.join(evd, sn), sheet);
  console.log('live options', out.length, dir); process.exit(0);
}
if (flag === '--kit') {
  const v = V.find((x) => x.num === +kitNum); if (!v) throw new Error(`no twin item #${kitNum}`);
  // optional 5th arg: the Eagle Live element (e.g. L9) replaces the default live arcs for the Eagle Live product
  const liveId = process.argv[6], LD = liveId ? liveDefs() : null, LEl = LD ? [...LD.LIVE, ...LD.LIVE2].find((x) => x.id === liveId) : null; if (liveId && !LEl) throw new Error(`no Eagle Live option ${liveId}`);
  const KMEM = MEMBERS.map((m) => (m.id === 'live' && LEl ? { ...m, el: LEl.el, liveOption: liveId } : m));
  const font = req('fontkit').openSync(path.resolve(toolsDir, 'node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.ttf'));
  const word = (text, size) => { const run = font.layout(text), sc = size / font.unitsPerEm; let x = 0, d = ''; run.glyphs.forEach((gl, i) => { d += gl.path.scale(sc, -sc).translate(x, 0).toSVG(); x += run.positions[i].xAdvance * sc - 0.02 * size; }); return { d, w: x + 0.02 * size }; };
  const inner = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const kd = path.join(root, `packages/eagle-ui/logo/marks/twin-r3-n${v.num}${liveId ? '-' + liveId : ''}`); fs.rmSync(kd, { recursive: true, force: true }); fs.mkdirSync(kd, { recursive: true });
  const W = (n, x) => fs.writeFileSync(path.join(kd, n), x + '\n'); const ink = { dark: c('slate', 12), light: c('slate', 12, false) };
  for (const mem of KMEM) {
    const hero = render(v, mem), flat = render(v, mem, { flat: true });
    W(`hero-${mem.id}.svg`, hero); W(`flat-${mem.id}.svg`, flat); W(`fav16-${mem.id}.svg`, mem.liveOption ? LD.px16([...LD.LIVE, ...LD.LIVE2].find((x) => x.id === mem.liveOption).px) : fav16(v, mem));
    for (const m of ['dark', 'light']) { const wd = word(mem.name, 22), Wd = Math.ceil(32 + 10 + wd.w + 2);
      W(`lockup-${mem.id}-${m}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Wd} 40" width="${Wd}" height="40"><svg x="0" y="4" width="32" height="32" viewBox="0 0 64 64">${inner(flat)}</svg><path fill="${ink[m]}" transform="translate(42 ${f(20 + 22 * 0.36)})" d="${wd.d}"/></svg>`); }
    const big = word(mem.name, 96), sub = word('Utopia Models', 34);
    W(`og-${mem.id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630"><rect width="1200" height="630" fill="${c('slate', 1)}"/><svg x="110" y="165" width="300" height="300" viewBox="0 0 64 64">${inner(hero)}</svg><path fill="${c('slate', 12)}" transform="translate(470 ${f(315 + 96 * 0.36)})" d="${big.d}"/><path fill="${c('slate', 11)}" transform="translate(472 ${f(400 + 34 * 0.36)})" d="${sub.d}"/></svg>`);
  }
  // monochrome: pyramids + eye (disk, opening hole, iris, pupil hole), one ink, even-odd
  const g = twin(v.geo), e = v.eyeP, [cx, cy] = g.s, r = g.r, q = (x, y) => P([cx + x * r / 12, cy + y * r / 12]);
  const opening = e.open === 'almond' ? `M${q(-9.5, -1.5)}L${q(9.5, -4)}C${q(9, 3)} ${q(5, 6.5)} ${q(0, 6.5)}C${q(-5, 6.5)} ${q(-9, 3.5)} ${q(-9.5, -1.5)}Z` : circ(cx, cy, r * (e.ro || 0.6));
  const ic = [cx + (e.dx || 0) * r, cy + (e.dy || 0) * r];
  W('mono.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g fill="currentColor"><path d="${g.ps.map((p) => poly(p.tri)).join('')}"/>${v.horizon ? `<path d="M6 ${f(g.horizon - 0.5)}H58v1H6Z"/>` : ''}<g${e.tilt ? ` transform="rotate(${e.tilt} ${f(cx)} ${f(cy)})"` : ''}><path fill-rule="evenodd" d="${circ(cx, cy, r)}${opening}${circ(...ic, r * e.iris)}${circ(...ic, r * e.pupil)}"/></g></g></svg>`);
  // Android adaptive icon foreground (108 dp canvas, glyph inside the 66 dp safe circle), transparent; background = slate 1
  const glyph = inner(render(v, MEMBERS[0], { flat: true })).replace(/<rect width="64" height="64" rx="14" fill="[^"]+"\/>/, '');
  W('adaptive-foreground.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108"><g transform="translate(25.2 25.2) scale(0.9)">${glyph}</g></svg>`);
  W('kit.json', JSON.stringify({ id: `twin-r3/n${v.num}`, live_option: liveId || null, num: v.num, name: v.name, note: v.note, eye: e ? `${e.vid} ${e.name}` : null, background: c('slate', 1), two_blues: v.shade?.lin || null, official_blue: c('cyan', 9), products: KMEM.map((m) => ({ id: m.id, name: m.name, ...(m.liveOption ? { live_option: m.liveOption } : {}) })) }, null, 1));
  console.log('kit', kd); process.exit(0);
}
const dir = path.join(root, 'pages/eagle-ui/twin'); fs.mkdirSync(dir, { recursive: true }); // index.html is hand-written: keep it
for (const e of fs.readdirSync(dir, { withFileTypes: true })) if (e.isDirectory() && /^[vn]\d+-/.test(e.name)) fs.rmSync(path.join(dir, e.name), { recursive: true });
const png = (svg, px, out) => sharp(Buffer.from(svg), { density: 72 * px / 64 }).resize(px, px).png().toFile(out);
const out = [];
for (const v of V) { const members = [];
  for (const mem of MEMBERS) { const key = `${v.id}-${mem.id}`, d = path.join(dir, key); fs.mkdirSync(d);
    const icon = render(v, mem), f16 = fav16(v, mem), flat = v.art ? render(v, mem, { flat: true }) : icon; fs.writeFileSync(path.join(d, 'icon.svg'), icon + '\n'); fs.writeFileSync(path.join(d, 'fav16.svg'), f16 + '\n');
    await png(icon, 192, path.join(d, 'icon-192.png')); await png(flat, 32, path.join(d, 'favicon-32.png')); if (['museum', 'lead', 'paper', 'facet'].includes(v.group) || [28, 30, 39].includes(v.num)) await png(icon, 512, path.join(d, 'icon-512.png'));
    await sharp(Buffer.from(f16), { density: 72 }).resize(16, 16, { kernel: 'nearest' }).png().toFile(path.join(d, 'favicon-16.png'));
    members.push({ id: mem.id, name: mem.name, files: { ...((['museum', 'lead', 'paper', 'facet'].includes(v.group) || [28, 30, 39].includes(v.num)) ? { 'icon-512': `${key}/icon-512.png` } : {}), 'icon-192': `${key}/icon-192.png`, 'favicon-32': `${key}/favicon-32.png`, 'favicon-16': `${key}/favicon-16.png`, icon: `${key}/icon.svg` } }); }
  const ref = REFS.find((r) => r.id === v.ref); if (!ref) throw new Error(`twin ${v.id}: every variation names the reference it copies`);
  out.push({ id: v.id, num: v.num, group: v.group, ...(v.eyeP ? { eye: `${v.eyeP.vid} ${v.eyeP.name}` } : {}), name: v.name, note: v.note, ...(v.shade ? { shade: v.shade.name, shade_of: v.shadeOf, contrast: f(ratio(v.pal.sun, v.faces === 'grad' ? c('slate', 1) : v.pal.tile)) } : {}), ref: { name: ref.name, link: ref.link, copy: ref.copy }, members }); }
fs.writeFileSync(path.join(dir, 'variants.json'), JSON.stringify({ run: 'Twin variations round 2 (UTO-19728)', kept: [1, 10, 12], base: 'round 4 Twin Akhet without glow or beams', rules: ['pyramids at the Giza slope 51.84 deg, mirrored on one horizon, whole (R-07)', 'eye on the axis, clear of both pyramids', 'R-08: no static beams, rays, glow or translucent overlays; a radial gradient only inside the eye', 'every eye at least 3:1 against its tile (WCAG 1.4.11), each blue shade included', 'museum ideas simplify to a flat 32 px and a pixel 16 px', 'no red or warm colour; Eagle Live uses blue broadcast arcs', '16 px: hand-built pixel grid, pyramids mirrored, eye and badges touch nothing'], references: REFS, variants: out }, null, 1) + '\n');
// eye study: the 15 emotional eyes alone, large
const ed = path.join(dir, 'eyes'); fs.rmSync(ed, { recursive: true, force: true }); fs.mkdirSync(ed);
const eyeOut = [];
for (const e of EYE_BASES) { const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${c('slate', 1)}"/>${eyeX(e, [32, 32], 22, c('cyan', 9))}</svg>`;
  if (/opacity|radialGradient|clip-?path|<mask/.test(svg)) throw new Error(`eye ${e.id}: R-08`); fs.writeFileSync(path.join(ed, `${e.id}.svg`), svg + '\n'); await png(svg, 192, path.join(ed, `${e.id}.png`)); eyeOut.push({ id: e.id, name: e.name, file: `eyes/${e.id}.png` }); }
const vj = JSON.parse(fs.readFileSync(path.join(dir, 'variants.json'), 'utf8')); vj.eyes = eyeOut; vj.run = 'Twin variations round 4 (UTO-19728)'; vj.kept = [1, 10, 12, 20, 21, 28, 30, 35, 36, 39];
fs.writeFileSync(path.join(dir, 'variants.json'), JSON.stringify(vj, null, 1) + '\n');
const usedV = V.filter((v) => v.eyeP && !String(v.group).startsWith('r4')).map((v) => v.eyeP.vid); if (new Set(usedV).size !== usedV.length) throw new Error('two new items share the same eye');
console.log('twin variations', out.length, 'eyes', eyeOut.length);
