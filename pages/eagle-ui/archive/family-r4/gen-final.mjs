// Eagle family mark, final round 4 (fleet-lu335, UTO-19728). Tyler 12-14: "pyramids with real Giza proportions, wider than tall and
// symmetric, with a lit face and a shadow face so they read as pyramids never cut into. Make it feel like magic, glowing light from the
// eagle eye over the pyramids at sunrise, the official blue". Three directions, each a hero app icon (512/192, light, glow, rays, stone
// coursing) and a FLAT version (32/16, mono, lockups), for the Eagle family: Eagle Eye, Eagle Live, Agent Eagle, Resource kit.
// Colours: Radix Colors slate + cyan (official blue = Radix cyan 9) read from the package (brand-lint
// rule L: no literals here; rule G: no gold or warm hue anywhere).
// usage: node gen-final.mjs <tools dir> <repo root>   (tools dir: `npm i fontkit@2 sharp@0.33 @radix-ui/colors@3 geist@1`)
// The run FAILS when a mark breaks a rule checked below (R-07 pyramids whole, Giza slope, symmetry, horizon, clearances, flat small sizes).
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const [toolsDir, root] = process.argv.slice(2);
const req = createRequire(path.resolve(toolsDir, 'node_modules', 'x.js'));
const RX = req('@radix-ui/colors'), fontkit = req('fontkit'), sharp = req('sharp');
const font = fontkit.openSync(path.resolve(toolsDir, 'node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.ttf'));
const c = (name, step, dark = false) => RX[name + (dark ? 'Dark' : '')][name + step];
const WHITE = 'white';
const K = {
  dark: { bg: c('slate', 1, true), surface: c('slate', 2, true), text: c('slate', 12, true), muted: c('slate', 11, true), accent: c('cyan', 9, true), accentText: c('cyan', 11, true), hi: c('cyan', 12, true), subtle: c('cyan', 3, true) },
  light: { bg: c('slate', 1), surface: c('slate', 2), text: c('slate', 12), muted: c('slate', 11), accent: c('cyan', 9), accentText: c('cyan', 11), hi: c('cyan', 12), subtle: c('cyan', 3) },
};
const f = (n) => Math.round(n * 100) / 100;
const P = (p) => `${f(p[0])} ${f(p[1])}`;

// ---------- rules ----------
const GIZA = 51.84, SLOPE_TOL = 1, TAN = Math.tan(GIZA * Math.PI / 180); // the Great Pyramid's face angle; base:height = 2 / tan = 1.572
const GAP = 4, LIVE = [8, 56];
const GRID = { name: 'Apple app icon grid and Material product icon keylines', link: 'https://developer.apple.com/design/human-interface-guidelines/app-icons',
  spec: '64-unit box (Material 192 dp / 3); live area 8 to 56; every pyramid at the Great Pyramid face slope 51.84 deg (base:height 1.57:1), symmetric about its own axis, all on one horizon; the eye at least 4 units from every pyramid; composition centred vertically' };

// ---------- geometry ----------
const circ = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
function segDist(p, a, b) { const d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))); return Math.hypot(p[0] - a[0] - t * d[0], p[1] - a[1] - t * d[1]); }
function inTri(p, [a, b, cc]) { const s = (u, v, w) => (u[0] - w[0]) * (v[1] - w[1]) - (v[0] - w[0]) * (u[1] - w[1]); const d1 = s(p, a, b), d2 = s(p, b, cc), d3 = s(p, cc, a); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); }
const triClear = (p, t, r) => (inTri(p, t) ? -1 : Math.min(...t.map((q, i) => segDist(p, q, t[(i + 1) % 3])))) - r;
const poly = (pts) => `M${pts.map(P).join('L')}Z`;
let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// A pyramid: whole symmetric silhouette [L, A, R]; inside it, a ridge from the apex to a foot on the base splits a lit face (toward the
// light, the wider one) from a shadow face. Faces are fills INSIDE the silhouette: the outline is never cut (R-07).
function pyramid(cx, hb, horizon, litSide) { // litSide: 1 = right face lit, -1 = left face lit
  const h = hb * TAN, A = [cx, horizon - h], L = [cx - hb, horizon], R = [cx + hb, horizon], F = [cx - litSide * 0.3 * hb, horizon];
  const lit = litSide > 0 ? [A, F, R] : [L, F, A], shade = litSide > 0 ? [L, F, A] : [A, F, R];
  return { cx, hb, h, A, L, R, F, tri: [L, A, R], lit, shade, litSide };
}
// Compose: pyramids on one horizon, the sun at x = sx lowered until its clearance to the nearest pyramid is GAP, then everything
// shifted so the composition (sun top to horizon) is centred in the live area.
function compose({ pyr, sx, r }) {
  const horizon = 50; let ps = pyr.map(([cx, hb, lit]) => pyramid(cx, hb, horizon, lit));
  const clear = (y) => Math.min(...ps.map((p) => triClear([sx, y], p.tri, r)));
  let lo = -60, hi = horizon; for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2; if (clear(m) > GAP) lo = m; else hi = m; }
  const dy = (LIVE[0] + LIVE[1]) / 2 - ((lo - r) + horizon) / 2;
  ps = pyr.map(([cx, hb, lit]) => pyramid(cx, hb, horizon + dy, lit));
  return { ps, s: [sx, lo + dy], r, horizon: horizon + dy };
}

// ---------- the three directions ----------
const DIRS = [
  { id: 'twin', name: 'Twin Akhet', say: 'Twin',
    what: 'Two Giza pyramids, mirror images on one horizon, the eagle eye rising between them at sunrise. Rays and a soft blue glow spill over the lit inner faces; the outer faces fall into shadow.',
    prior: { name: 'Apple app icon lighting (macOS Big Sur onward): one light source, dimensional faces, a flat glyph at small sizes', link: 'https://developer.apple.com/design/human-interface-guidelines/app-icons' },
    spec: { pyr: [[18, 12, 1], [46, 12, -1]], sx: 32, r: 8 } },
  { id: 'giza', name: 'Giza dawn', say: 'Giza',
    what: 'The three pyramids of Giza (great, middle, small) on one horizon, the eye rising behind the gap at dawn, light raking across the faces that turn toward it.',
    prior: { name: 'Stripe Press covers: layered geometric landscapes under one light source', link: 'https://press.stripe.com/' },
    spec: { pyr: [[16, 11.5, 1], [38, 8, -1], [53.5, 5, -1]], sx: 29, r: 7.5 } },
  { id: 'capstone', name: 'Rising capstone', say: 'Capstone',
    what: 'One great pyramid with the eagle eye rising above its apex like a capstone of light; rays fan out and blue sand-light particles drift around the eye. Note: an eye above a single pyramid reads close to the Eye of Providence on the US dollar bill.',
    prior: { name: 'Raycast and Arc app icons (glow and depth in a simple glyph) plus the utopiamodels.ai sand particles redrawn in Clear sky light', link: 'https://www.raycast.com/press' },
    spec: { pyr: [[32, 22, -1]], sx: 32, r: 8 } },
];
const BADGE = { c: [53, 11], r: 6.5 };
const MEMBERS = [
  { id: 'eye', name: 'Eagle Eye', badge: 'none (the base mark)', parts: () => [] },
  // Eagle Live: no red, no recording dot (Tyler 12-14: "I don't really like the red"): broadcast arcs in the official blue rising from the eye
  { id: 'live', name: 'Eagle Live', badge: 'broadcast arcs from the eye (official blue, no red)', arcs: true, parts: () => [] },
  { id: 'agent', name: 'Agent Eagle', badge: 'prompt badge (> and _ cut from a white disk)', parts: () => { const [x, y] = BADGE.c;
    return [{ role: 'badge', d: circ(x, y, BADGE.r) + `M${x - 3.6} ${y - 2.9}L${x - 0.6} ${y}L${x - 3.6} ${y + 2.9}L${x - 3.6} ${y + 1.3}L${x - 2.3} ${y}L${x - 3.6} ${y - 1.3}Z` + `M${x + 0.2} ${y + 1.8}h3.6v1.3h-3.6Z` }]; } },
  { id: 'kit', name: 'Resource kit', badge: 'stack badge (three sheets cut from a cyan disk)', parts: () => { const [x, y] = BADGE.c;
    return [{ role: 'kit', d: circ(x, y, BADGE.r) + [-2.7, 0, 2.7].map((o) => `M${x - 3.2} ${y + o - 0.7}h6.4v1.4h-6.4Z`).join('') }]; } },
];
// the eye: sun disk + almond cut under a straight falcon brow + pupil set forward
function eyeParts(s, r) { const q = (x, y) => P([s[0] + x * r / 12, s[1] + y * r / 12]), pu = [s[0] + 2 * r / 12, s[1] + r / 12, 2.8 * r / 12];
  return { disk: circ(...s, r), almond: `M${q(-9.5, -1.5)}L${q(9.5, -4)}C${q(9, 3)} ${q(5, 6.5)} ${q(0, 6.5)}C${q(-5, 6.5)} ${q(-9, 3.5)} ${q(-9.5, -1.5)}Z`, pupil: pu }; }

// broadcast arcs: two annular sectors on each upper side of the eye (filled shapes, so the mono version stays one path)
function arcSector(s, r0, r1, a0, a1) { const p = (r, a) => [s[0] + r * Math.cos(a * Math.PI / 180), s[1] + r * Math.sin(a * Math.PI / 180)];
  return `M${P(p(r1, a0))}A${f(r1)} ${f(r1)} 0 0 1 ${P(p(r1, a1))}L${P(p(r0, a1))}A${f(r0)} ${f(r0)} 0 0 0 ${P(p(r0, a0))}Z`; }
const ARCS = [[2.2, 3.6], [5, 6.4]], ARC_ANGLES = [[-158, -122], [-58, -22]];
function arcParts(g) { return ARCS.flatMap(([a, b]) => ARC_ANGLES.map(([t0, t1]) => ({ role: 'arc', d: arcSector(g.s, g.r + a, g.r + b, t0, t1), pts: [t0, (t0 + t1) / 2, t1].flatMap((t) => [g.r + a, g.r + b].map((rr) => [g.s[0] + rr * Math.cos(t * Math.PI / 180), g.s[1] + rr * Math.sin(t * Math.PI / 180)])) }))); }
// no product badge or element may be red or ruby (Tyler 12-14 on Eagle Live: no red)
function hue(hex) { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (!d) return { h: 0, s: 0 }; const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return { h: (h * 60 + 360) % 360, s: d / (1 - Math.abs(mx + mn - 1)) }; }
function noRed(id, cols) { for (const col of cols) { if (!/^#[0-9a-f]{6}$/i.test(col)) continue; const { h, s: sat } = hue(col); if (sat > 0.3 && (h >= 330 || h <= 20)) throw new Error(`mark ${id}: a product element is red/ruby (${col}); Eagle products use no red badge`); } }

// ---------- checks ----------
function check(id, g, badge) {
  const err = (m) => { throw new Error(`mark ${id}: ${m}`); };
  for (const p of g.ps) {
    const [L, A, R] = p.tri, slope = Math.atan2(R[1] - A[1], R[0] - A[0]) * 180 / Math.PI, slopeL = Math.atan2(L[1] - A[1], A[0] - L[0]) * 180 / Math.PI;
    if (Math.abs(slope - GIZA) > SLOPE_TOL || Math.abs(slopeL - GIZA) > SLOPE_TOL) err(`slope ${f(slope)} / ${f(slopeL)} deg is not Giza (${GIZA} +/- ${SLOPE_TOL})`);
    if (Math.abs(A[0] - (L[0] + R[0]) / 2) > 0.01 || Math.abs(L[1] - R[1]) > 0.01) err('a pyramid is not symmetric about its own axis');
    if ((R[0] - L[0]) / (L[1] - A[1]) < 1.5) err('a pyramid is taller than Giza proportions');
    if (!(p.F[0] > L[0] && p.F[0] < R[0] && Math.abs(p.F[1] - L[1]) < 0.01)) err('R-07: the ridge does not end on the base inside the pyramid');
    if (triClear(g.s, p.tri, g.r) < GAP - 0.5) err('R-07: the eye is too close to a pyramid');
    if (badge && triClear(BADGE.c, p.tri, BADGE.r) < 2) err('the badge touches a pyramid');
  }
  if (new Set(g.ps.map((p) => f(p.L[1]))).size !== 1) err('pyramids are not on one horizon');
  const xs = g.ps.map((p) => [p.L[0], p.R[0]]).sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < xs.length; i++) if (xs[i][0] - xs[i - 1][1] < 2) err('pyramids touch or overlap (one would cut into the other)');
  for (const p of g.ps) if (p.L[0] < LIVE[0] - 6 || p.R[0] > LIVE[1] + 6) err('a pyramid leaves the icon');
  if (Math.abs((g.s[1] - g.r + g.horizon) / 2 - 32) > 0.5) err('composition is not centred vertically');
  if (badge && Math.hypot(BADGE.c[0] - g.s[0], BADGE.c[1] - g.s[1]) - g.r - BADGE.r < 2) err('the badge touches the eye');
}

// ---------- flat rendering (32, mono, lockups): no gradients ----------
const colour = (role, m) => ({ lit: K[m].text, shade: K[m].muted, sun: K[m].accent, pupil: K[m].hi, arc: K[m].accent, badge: K[m].text, kit: K[m].accentText })[role];
function build(d, mem) { const g = compose(d.spec), extra = [...mem.parts(), ...(mem.arcs ? arcParts(g) : [])]; check(`${d.id}-${mem.id}`, g, mem.parts().length > 0);
  for (const a of extra.filter((p) => p.pts)) for (const q of a.pts) for (const p of g.ps) if (triClear(q, p.tri, 0) < 2) throw new Error(`mark ${d.id}-${mem.id}: a broadcast arc comes within 2 of a pyramid`);
  for (const a of extra.filter((p) => p.pts)) for (const q of a.pts) if (q[1] < 2 || q[0] < 2 || q[0] > 62) throw new Error(`mark ${d.id}-${mem.id}: a broadcast arc leaves the icon`);
  noRed(`${d.id}-${mem.id}`, extra.map((p) => colour(p.role, 'dark')));
  return { g, extra }; }
function flatGlyph(d, mem, m) { const { g, extra } = build(d, mem), e = eyeParts(g.s, g.r);
  return g.ps.map((p) => `<path fill="${colour('lit', m)}" d="${poly(p.lit)}"/><path fill="${colour('shade', m)}" d="${poly(p.shade)}"/>`).join('') +
    `<path fill="${colour('sun', m)}" fill-rule="evenodd" d="${e.disk}${e.almond}"/><path fill="${colour('pupil', m)}" d="${circ(...e.pupil)}"/>` +
    extra.map((p) => `<path fill="${colour(p.role, m)}" fill-rule="evenodd" d="${p.d}"/>`).join(''); }
const flatSvg = (d, mem) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${K.dark.bg}"/>${flatGlyph(d, mem, 'dark')}</svg>`;
const monoSvg = (d, mem) => { const { g, extra } = build(d, mem), e = eyeParts(g.s, g.r);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="${g.ps.map((p) => poly(p.tri)).join('')}${e.disk}${e.almond}${circ(...e.pupil)}${extra.map((p) => p.d).join('')}"/></svg>`; };

// ---------- hero rendering (512/192): sunrise sky, glow, rays, sand-light, lit/shadow faces with stone coursing ----------
function heroSvg(d, mem) {
  const { g, extra } = build(d, mem), e = eyeParts(g.s, g.r), [sx, sy] = g.s, u = `${d.id}${mem.id}`;
  const st = (o, col, op = 1) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${op}"/>`;
  const defs = `<linearGradient id="sky${u}" x1="0" y1="0" x2="0" y2="1">${st(0, c('slate', 1, true))}${st(0.45, c('cyan', 2, true))}${st(g.horizon / 64, c('cyan', 4, true))}${st(g.horizon / 64 + 0.001, c('cyan', 1, true))}${st(1, c('slate', 1, true))}</linearGradient>` +
    `<radialGradient id="glow${u}" cx="${sx / 64}" cy="${sy / 64}" r="0.62">${st(0, c('cyan', 11, true), 0.75)}${st(0.22, c('cyan', 9, true), 0.35)}${st(0.6, c('cyan', 7, true), 0.08)}${st(1, c('cyan', 7, true), 0)}</radialGradient>` +
    `<radialGradient id="ray${u}" gradientUnits="userSpaceOnUse" cx="${sx}" cy="${sy}" r="44">${st(0, WHITE, 0.55)}${st(0.35, c('cyan', 12, true), 0.22)}${st(1, c('cyan', 11, true), 0)}</radialGradient>` +
    `<radialGradient id="sun${u}" cx="0.42" cy="0.38" r="0.7">${st(0, WHITE)}${st(0.35, c('cyan', 12, true))}${st(0.7, c('cyan', 11, true))}${st(1, c('cyan', 9, true))}</radialGradient>` +
    `<linearGradient id="lit${u}" x1="0" y1="0" x2="0" y2="1">${st(0, WHITE)}${st(0.55, c('cyan', 12, true))}${st(1, c('cyan', 10, true))}</linearGradient>` +
    `<linearGradient id="shd${u}" x1="0" y1="0" x2="0" y2="1">${st(0, c('cyan', 8, true))}${st(1, c('cyan', 5, true))}</linearGradient>`;
  // rays: thin wedges fanning up from the eye (behind the pyramids, so no pyramid is touched)
  let rays = ''; const N = 13; for (let i = 0; i < N; i++) { const a = Math.PI + (i + 0.5) * Math.PI / N, w = (i % 2 ? 0.035 : 0.06), L = i % 2 ? 34 : 46;
    rays += `<path d="M${P([sx, sy])}L${P([sx + L * Math.cos(a - w), sy + L * Math.sin(a - w)])}L${P([sx + L * Math.cos(a + w), sy + L * Math.sin(a + w)])}Z"/>`; }
  // sand-light particles (the utopiamodels.ai sand, redrawn in Clear sky light): seeded, in the sky only
  seed = 7 + d.id.length; let dust = '';
  for (let i = 0; i < 46; i++) { const a = Math.PI + rnd() * Math.PI, rr = g.r + 3 + rnd() * 24, x = sx + rr * Math.cos(a), y = sy + rr * Math.sin(a) * 0.8;
    if (y > g.horizon - 1 || x < 3 || x > 61 || y < 3 || g.ps.some((p) => inTri([x, y], p.tri))) continue;
    dust += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.18 + rnd() * 0.32)}" fill="${rnd() > 0.5 ? c('cyan', 12, true) : WHITE}" opacity="${f(0.25 + (1 - rr / 30) * 0.6)}"/>`; }
  // stone coursing: horizontal lines spanning each face, computed (no clipping)
  const course = (p) => { let s = ''; const n = Math.max(3, Math.round(p.h / 2.1));
    for (let k = 1; k < n; k++) { const y = p.L[1] - (p.h * k) / n, t = (p.L[1] - y) / p.h, xl = p.L[0] + t * p.hb, xr = p.R[0] - t * p.hb, xf = p.F[0] + t * (p.A[0] - p.F[0]);
      s += `<path d="M${P([xl + 0.15, y])}H${f(xf - 0.15)}" stroke="${p.litSide > 0 ? WHITE : c('cyan', 11, true)}" stroke-opacity="${p.litSide > 0 ? 0.12 : 0.28}"/><path d="M${P([xf + 0.15, y])}H${f(xr - 0.15)}" stroke="${p.litSide > 0 ? c('cyan', 11, true) : WHITE}" stroke-opacity="${p.litSide > 0 ? 0.28 : 0.12}"/>`; }
    return `<g stroke-width="0.3">${s}</g>`; };
  const pyr = g.ps.map((p) => `<path fill="url(#lit${u})" d="${poly(p.lit)}"/><path fill="url(#shd${u})" d="${poly(p.shade)}"/>${course(p)}<path d="M${P(p.A)}L${P(p.F)}" stroke="${WHITE}" stroke-opacity="0.35" stroke-width="0.25"/>`).join('');
  const horizonLine = `<path d="M6 ${f(g.horizon)}H58" stroke="${c('cyan', 11, true)}" stroke-opacity="0.45" stroke-width="0.4"/>`;
  const eye = `<circle cx="${f(sx)}" cy="${f(sy)}" r="${f(g.r + 1.6)}" fill="${c('cyan', 11, true)}" opacity="0.28"/><path fill="url(#sun${u})" fill-rule="evenodd" d="${e.disk}${e.almond}"/>` +
    `<path fill="${c('slate', 1, true)}" d="${e.almond}"/><path fill="${c('cyan', 12, true)}" d="${circ(...e.pupil)}"/><circle cx="${f(e.pupil[0] + e.pupil[2] * 0.35)}" cy="${f(e.pupil[1] - e.pupil[2] * 0.35)}" r="${f(e.pupil[2] * 0.3)}" fill="${WHITE}"/>`;
  const badges = extra.map((p) => p.role === 'arc' ? `<path fill="${c('cyan', 11, true)}" d="${p.d}"/>` : `<path fill="${colour(p.role, 'dark')}" fill-rule="evenodd" d="${p.d}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs>${defs}</defs><rect width="64" height="64" rx="14" fill="url(#sky${u})"/><rect width="64" height="64" rx="14" fill="url(#glow${u})"/><g fill="url(#ray${u})">${rays}</g>${dust}${horizonLine}${pyr}${eye}${badges}</svg>`;
}

// ---------- favicon 16: hand-drawn pixel grids ----------
// Each pyramid: an apex (1 px, or 2 px for a centred single pyramid), rows widening by round(j / tan 51.84) per side, lit face W and
// shadow face M split at the apex column. The eye: a sprite centred on the sun's column. Key: ' ' nothing, '.' tile, W ink, M shadow,
// C cyan, H cyan 12, K cyan 11.
const PIX = {
  twin: { pyr: [[3, 5, 1, 1], [12, 5, -1, 1]], base: 13, eye: [2, 5, [' CCCC ', 'CCCCCC', 'C....C', 'CC.HCC', 'CCCCCC', ' CCCC ']] },
  giza: { pyr: [[3, 4, 1, 1], [9, 3, -1, 1], [14, 2, -1, 1]], base: 13, eye: [2, 4, [' CCCC ', 'CCCCCC', 'C....C', 'CC.HCC', 'CCCCCC', ' CCCC ']] },
  capstone: { pyr: [[7, 7, -1, 2]], base: 13, eye: [1, 6, [' CC ', 'CCCC', 'C.HC', ' CC ']] },
};
const BADGE16 = { eye: null, live: null, agent: ['WWW', 'W.W', 'WWW'], kit: ['KKK', '   ', 'KKK'] }, BADGE16_AT = [2, 13];
const CORNERS = [[0, 0], [0, 1], [0, 14], [0, 15], [1, 0], [1, 15], [14, 0], [14, 15], [15, 0], [15, 1], [15, 14], [15, 15]];
function grid16(d, mem) {
  const id = `${d.id}-${mem.id} 16 px`, sp = PIX[d.id], g = Array.from({ length: 16 }, () => Array(16).fill('.')), own = Array.from({ length: 16 }, () => Array(16).fill(''));
  const err = (m) => { throw new Error(`mark ${id}: ${m}`); };
  for (const [y, x] of CORNERS) g[y][x] = ' ';
  const put = (y, x, ch, who) => { if (g[y]?.[x] !== '.' || own[y][x]) err(`${who} at row ${y} col ${x} lands on something`); g[y][x] = ch; own[y][x] = who; };
  sp.pyr.forEach(([ax, rows, lit, w], i) => { for (let j = 0; j < rows; j++) { const h = Math.round(j / TAN), y = sp.base - rows + 1 + j;
    for (let x = ax - h; x <= ax + w - 1 + h; x++) { const left = x < ax + (w - 1) / 2; put(y, x, (lit > 0 ? !left || (w === 1 && x === ax) : left || (w === 1 && x === ax)) ? 'W' : 'M', 'p' + i); } } });
  const sprite = ([y0, x0, rows], who) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== ' ') put(y0 + j, x0 + i, ch, who); }));
  sprite(sp.eye, 'eye'); if (BADGE16[mem.id]) sprite([...BADGE16_AT, BADGE16[mem.id]], 'badge');
  if (mem.arcs) { const [ey, ex, rows] = sp.eye, w = rows[0].length; for (const y of [ey, ey + 1]) { put(y, ex - 2, 'C', 'badge'); put(y, ex + w + 1, 'C', 'badge'); } }
  const cells = (who) => own.flatMap((r, y) => r.flatMap((o, x) => (o === who ? [[y, x]] : [])));
  const pyrs = sp.pyr.map((_, i) => cells('p' + i)), bottoms = new Set();
  pyrs.forEach((C, i) => { const [ax, , , w] = sp.pyr[i], mid = ax + (w - 1) / 2; let last = -1;
    if (!C.every(([y, x]) => own[y][Math.round(2 * mid - x)] === 'p' + i)) err(`pyramid ${i} is not symmetric about its own axis`);
    for (let y = 0; y < 16; y++) { const xs = C.filter((q) => q[0] === y).map((q) => q[1]); if (!xs.length) continue;
      if (Math.max(...xs) - Math.min(...xs) + 1 !== xs.length || xs.length < last) err(`R-07: pyramid ${i} is not whole at row ${y}`); last = xs.length; }
    bottoms.add(Math.max(...C.map((q) => q[0]))); });
  if (bottoms.size !== 1) err('pyramids are not on one horizon');
  const gap = (A, B) => Math.min(...A.flatMap(([y, x]) => B.map(([v, u2]) => Math.max(Math.abs(y - v), Math.abs(x - u2)))));
  const all = pyrs.flat(), E = cells('eye'), B = cells('badge');
  if (gap(E, all) < 2) err('the eye touches a pyramid');
  if (B.length && gap(B, [...all, ...E]) < 2) err('the badge touches the mark');
  for (let i = 0; i < pyrs.length; i++) for (let j = i + 1; j < pyrs.length; j++) if (gap(pyrs[i], pyrs[j]) < 2) err('two pyramids touch');
  return g.map((r) => r.join(''));
}
function fav16Svg(d, mem) {
  const col = { '.': K.dark.bg, W: K.dark.text, M: K.dark.muted, C: K.dark.accent, H: K.dark.hi, K: K.dark.accentText }; noRed(`${d.id}-${mem.id} 16 px`, Object.values(col)); let rects = '';
  grid16(d, mem).forEach((row, y) => { for (let x = 0; x < 16;) { let e = x; while (e < 16 && row[e] === row[x]) e++; if (row[x] !== ' ') rects += `<rect x="${x}" y="${y}" width="${e - x}" height="1" fill="${col[row[x]]}"/>`; x = e; } });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">${rects}</svg>`;
}

// ---------- lockups (flat mark + Geist SemiBold wordmark; Linear mark + sentence-case wordmark) ----------
function word(text, size) { const run = font.layout(text), s = size / font.unitsPerEm; let x = 0, d = '';
  run.glyphs.forEach((g, i) => { d += g.path.scale(s, -s).translate(x, 0).toSVG(); x += run.positions[i].xAdvance * s - 0.02 * size; }); return { d, w: x + 0.02 * size }; }
function lockup(d, mem, m) { const H = 40, mark = 32, size = 22, gap = 10, wd = word(mem.name, size), base = H / 2 + size * 0.36, W = Math.ceil(mark + gap + wd.w + 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><g transform="translate(0 ${(H - mark) / 2}) scale(${mark / 64})">${flatGlyph(d, mem, m)}</g><path fill="${K[m].text}" transform="translate(${mark + gap} ${f(base)})" d="${wd.d}"/></svg>`; }

// ---------- write ----------
const pageDir = path.join(root, 'pages/eagle-ui/final'), pkgDir = path.join(root, 'packages/eagle-ui/logo/final');
fs.rmSync(pkgDir, { recursive: true, force: true }); fs.mkdirSync(pkgDir, { recursive: true });
for (const dd of DIRS) for (const mem of MEMBERS) fs.rmSync(path.join(pageDir, `${dd.id}-${mem.id}`), { recursive: true, force: true }); // r3/ (round 3) stays
const png = (svg, px, out) => sharp(Buffer.from(svg), { density: 72 * px / 64 }).resize(px, px).png().toFile(out);
const out = [];
for (const d of DIRS) {
  const members = [];
  for (const mem of MEMBERS) {
    const key = `${d.id}-${mem.id}`, dir = path.join(pageDir, key); fs.mkdirSync(dir, { recursive: true });
    const files = { hero: heroSvg(d, mem), icon: flatSvg(d, mem), mono: monoSvg(d, mem), fav16: fav16Svg(d, mem), 'lockup-dark': lockup(d, mem, 'dark'), 'lockup-light': lockup(d, mem, 'light') };
    for (const [k, svg] of Object.entries(files)) {
      if (/clip-?path|<mask/i.test(svg)) throw new Error(`R-07 ${key} ${k}: no clip-path or mask on a mark`);
      if (k !== 'hero' && /Gradient/.test(svg)) throw new Error(`${key} ${k}: small and flat versions carry no gradient`);
      fs.writeFileSync(path.join(dir, `${k}.svg`), svg + '\n'); fs.writeFileSync(path.join(pkgDir, `${key}-${k}.svg`), svg + '\n'); }
    await png(files.hero, 512, path.join(dir, 'icon-512.png')); await png(files.hero, 192, path.join(dir, 'icon-192.png')); await png(files.icon, 32, path.join(dir, 'favicon-32.png'));
    await sharp(Buffer.from(files.fav16), { density: 72 }).resize(16, 16, { kernel: 'nearest' }).png().toFile(path.join(dir, 'favicon-16.png'));
    members.push({ id: mem.id, name: mem.name, badge: mem.badge, svg: { mono: files.mono },
      files: Object.fromEntries(['icon-512.png', 'icon-192.png', 'favicon-32.png', 'favicon-16.png', 'hero.svg', 'icon.svg', 'mono.svg', 'lockup-dark.svg', 'lockup-light.svg'].map((n) => [n.replace(/\.(png|svg)$/, ''), `${key}/${n}`])) });
  }
  const g = compose(d.spec);
  out.push({ id: d.id, name: d.name, say: d.say, what: d.what, prior_art: d.prior, base: false,
    geometry: { pyramids: g.ps.map((p) => ({ base: f(2 * p.hb), height: f(p.h), slope_deg: f(Math.atan(p.h / p.hb) * 180 / Math.PI) })), sun: { c: g.s.map(f), r: g.r }, horizon: f(g.horizon) }, members });
}
const checks = ['every pyramid at the Giza face slope 51.84 +/- 1 deg (base:height about 1.57:1), symmetric about its own axis', 'R-07: silhouettes whole; lit and shadow faces are fills inside them; ridge ends on the base inside; no clip-path or mask',
  'all pyramids on one horizon, never touching or overlapping each other', 'the eye at least 4 units from every pyramid; composition centred vertically', 'badge at least 2 units from the pyramids and the eye; Eagle Live broadcast arcs at least 2 from every pyramid; no product element is red or ruby (hue 330-20 deg)',
  'gradients, glow, rays and coursing only in the 512/192 hero; 32 px, mono and lockups are flat', '16 px: hand-drawn pixel pyramids symmetric about their own axis, whole, one horizon, Giza-like widening; eye and badge touch nothing'];
const references = [
  ['Apple app icons (Human Interface Guidelines)', 'https://developer.apple.com/design/human-interface-guidelines/app-icons'], ['Stripe Press covers', 'https://press.stripe.com/'],
  ['Raycast press kit icons', 'https://www.raycast.com/press'], ['Arc browser icon', 'https://arc.net/'], ['Linear brand', 'https://linear.app/brand'],
  ['Top app icons on Dribbble', 'https://dribbble.com/tags/app_icon'], ['utopiamodels.ai sand particles (front page)', 'https://utopiamodels.ai/'],
  ['The Great Pyramid face angle 51.84 deg', 'https://en.wikipedia.org/wiki/Great_Pyramid_of_Giza']].map(([name, link]) => ({ name, link }));
fs.writeFileSync(path.join(pageDir, 'marks.json'), JSON.stringify({ run: 'fleet-lu335 final round 4 (UTO-19728): Giza pyramids, sunrise light, Eagle family', concept: 'c05 Akhet eye', grid: GRID, checks, references,
  tools: 'Recraft vector pass not run: no Recraft key in the vault (cred find recraft: no row; no RECRAFT key under fleet-infra, fleet-apps or fleet; key job fleet-481k2 still open). Hand-built SVG in code.',
  lockup_prior_art: { name: 'Linear mark + sentence-case wordmark lockup', link: 'https://linear.app/brand' },
  palette: { id: 'cyan', name: 'Clear sky', source: 'Radix Colors slate + cyan (no red: Eagle Live uses broadcast arcs)', link: 'https://www.radix-ui.com/colors', dark: K.dark, light: K.light }, weights: out }, null, 1) + '\n');
console.log('final marks', out.map((o) => `${o.id} ${o.geometry.pyramids.map((p) => p.slope_deg).join('/')}`).join(', '));
