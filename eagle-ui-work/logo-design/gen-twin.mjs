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
const [toolsDir, root] = process.argv.slice(2);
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
  return { defs, back, body, eye }; }
function render(v, mem, opts = {}) {
  const g = twin(v.geo), col = v.pal, u = `${v.id}${mem.id}${opts.flat ? 'f' : ''}`; let defs = '', back = '', body = '', eye = '';
  const isArt = v.art && !opts.flat, grad = v.faces === 'grad' && !opts.flat, gc = { tile: [c('slate', 1), c('cyan', 3)], lit: [c('slate', 12), c('cyan', 12)], shade: [c('cyan', 8), c('cyan', 5)], ...(v.grad || {}) };
  const lin = (id, [a, b2]) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b2}"/></linearGradient>`;
  if (v.seal) { back += `<circle cx="32" cy="32" r="21.5" fill="none" stroke="${col.shade}" stroke-width="1.6"/>`; for (const p of g.ps) for (const q of p.tri) if (Math.hypot(q[0] - 32, q[1] - 32) > 21.5 - 2) throw new Error(`twin ${v.id}: a pyramid crosses the seal`); }
  if (v.ground === 'flat') back += `<path fill="${c('slate', 3)}" d="${GROUND(g.horizon)}"/>`;
  if (v.ground === 'grad') { defs += lin(`gr${u}`, [c('cyan', 4), c('slate', 1)]); back += `<path fill="url(#gr${u})" d="${GROUND(g.horizon)}"/>`; }
  if (v.horizon) back += `<path d="M6 ${f(g.horizon)}H58" stroke="${col.shade}" stroke-width="1"/>`;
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
      else body += `<path fill="${col.lit}" d="${poly(p.lit)}"/><path fill="${col.shade}" d="${poly(p.shade)}"/>`;
    }
    let sun = col.sun;
    if (grad) { const st = v.eyeStops || (v.shade ? v.shade.stops : [c('cyan', 10), c('cyan', 8)]);
      defs += `<radialGradient id="eyeg${u}" cx="0.4" cy="0.35" r="0.75">${st.map((x, i) => `<stop offset="${f(i / (st.length - 1))}" stop-color="${x}"/>`).join('')}</radialGradient>`; sun = `url(#eyeg${u})`; }
    else if (v.shade?.lin && !opts.flat) { defs += `<linearGradient id="eyel${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${v.shade.lin[0]}"/><stop offset="1" stop-color="${v.shade.lin[1]}"/></linearGradient>`; sun = `url(#eyel${u})`; }
    eye = eyes[v.eye](g.s, g.r, { ...col, sun });
    if (v.spec && grad) eye += `<circle cx="${f(g.s[0] - g.r * 0.45)}" cy="${f(g.s[1] - g.r * 0.5)}" r="${f(g.r * 0.12)}" fill="${WHITE}"/>`;
  }
  if (grad) defs += lin(`t${u}`, gc.tile);
  const tile = grad ? `url(#t${u})` : col.tile;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${defs ? `<defs>${defs}</defs>` : ''}<rect width="64" height="64" rx="14" fill="${tile}"/>${back}${body}${eye}${mem.el(g, col)}</svg>`;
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

const dir = path.join(root, 'pages/eagle-ui/twin'); fs.mkdirSync(dir, { recursive: true }); // index.html is hand-written: keep it
for (const e of fs.readdirSync(dir, { withFileTypes: true })) if (e.isDirectory() && /^[vn]\d+-/.test(e.name)) fs.rmSync(path.join(dir, e.name), { recursive: true });
const png = (svg, px, out) => sharp(Buffer.from(svg), { density: 72 * px / 64 }).resize(px, px).png().toFile(out);
const out = [];
for (const v of V) { const members = [];
  for (const mem of MEMBERS) { const key = `${v.id}-${mem.id}`, d = path.join(dir, key); fs.mkdirSync(d);
    const icon = render(v, mem), f16 = fav16(v, mem), flat = v.art ? render(v, mem, { flat: true }) : icon; fs.writeFileSync(path.join(d, 'icon.svg'), icon + '\n'); fs.writeFileSync(path.join(d, 'fav16.svg'), f16 + '\n');
    await png(icon, 192, path.join(d, 'icon-192.png')); await png(flat, 32, path.join(d, 'favicon-32.png')); if (v.group === 'museum') await png(icon, 512, path.join(d, 'icon-512.png'));
    await sharp(Buffer.from(f16), { density: 72 }).resize(16, 16, { kernel: 'nearest' }).png().toFile(path.join(d, 'favicon-16.png'));
    members.push({ id: mem.id, name: mem.name, files: { ...(v.group === 'museum' ? { 'icon-512': `${key}/icon-512.png` } : {}), 'icon-192': `${key}/icon-192.png`, 'favicon-32': `${key}/favicon-32.png`, 'favicon-16': `${key}/favicon-16.png`, icon: `${key}/icon.svg` } }); }
  const ref = REFS.find((r) => r.id === v.ref); if (!ref) throw new Error(`twin ${v.id}: every variation names the reference it copies`);
  out.push({ id: v.id, num: v.num, group: v.group, name: v.name, note: v.note, ...(v.shade ? { shade: v.shade.name, shade_of: v.shadeOf, contrast: f(ratio(v.pal.sun, v.faces === 'grad' ? c('slate', 1) : v.pal.tile)) } : {}), ref: { name: ref.name, link: ref.link, copy: ref.copy }, members }); }
fs.writeFileSync(path.join(dir, 'variants.json'), JSON.stringify({ run: 'Twin variations round 2 (UTO-19728)', kept: [1, 10, 12], base: 'round 4 Twin Akhet without glow or beams', rules: ['pyramids at the Giza slope 51.84 deg, mirrored on one horizon, whole (R-07)', 'eye on the axis, clear of both pyramids', 'R-08: no static beams, rays, glow or translucent overlays; a radial gradient only inside the eye', 'every eye at least 3:1 against its tile (WCAG 1.4.11), each blue shade included', 'museum ideas simplify to a flat 32 px and a pixel 16 px', 'no red or warm colour; Eagle Live uses blue broadcast arcs', '16 px: hand-built pixel grid, pyramids mirrored, eye and badges touch nothing'], references: REFS, variants: out }, null, 1) + '\n');
console.log('twin variations', out.length);
