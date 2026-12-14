// Eagle Eye mark concepts, round 2 (UTO-19586). Colours come only from Radix Colors v3 (https://www.radix-ui.com/colors), read
// from the package, so this file holds no colour literals (brand-lint rule L). Output: concepts.json + one SVG per concept/variant.
// usage: node gen-marks.mjs <radix index.js> <eagles.json> <outdir>
import { createRequire } from 'node:module'; import fs from 'node:fs';
const [radixPath, eaglesPath, outDir] = process.argv.slice(2);
const R = createRequire(import.meta.url)(radixPath);
const E = JSON.parse(fs.readFileSync(eaglesPath, 'utf8'));
const c = (name, step, dark = false) => R[name + (dark ? 'Dark' : '')][name + step];
const W = 'white';
const INK = c('slate', 1, true), INK2 = c('slate', 2, true), INK3 = c('slate', 4, true);
const HEAD1 = E['eagle-1'], HEAD3 = E['eagle-3'];
// E3 outline only (first subpath) and its eye
const [H3OUT, H3EYE] = HEAD3.split(/ (?=M)/);

// ---------- geometry helpers ----------
function flatten(d) { // absolute M/C/L/Z only -> polygons
  const t = d.match(/[MCLZ]|-?[\d.]+/g); const polys = []; let cur = [], i = 0, cmd, x = 0, y = 0;
  while (i < t.length) {
    if (/[MCLZ]/.test(t[i])) cmd = t[i++];
    if (cmd === 'M') { if (cur.length) polys.push(cur); x = +t[i++]; y = +t[i++]; cur = [[x, y]]; cmd = 'L'; }
    else if (cmd === 'L') { x = +t[i++]; y = +t[i++]; cur.push([x, y]); }
    else if (cmd === 'C') { const p = [x, y, +t[i], +t[i + 1], +t[i + 2], +t[i + 3], +t[i + 4], +t[i + 5]]; i += 6;
      for (let s = 1; s <= 16; s++) { const u = s / 16, v = 1 - u; cur.push([v * v * v * p[0] + 3 * v * v * u * p[2] + 3 * v * u * u * p[4] + u * u * u * p[6], v * v * v * p[1] + 3 * v * v * u * p[3] + 3 * v * u * u * p[5] + u * u * u * p[7]]); }
      x = p[6]; y = p[7]; }
    else if (cmd === 'Z') { if (cur.length) polys.push(cur); cur = []; }
  }
  if (cur.length) polys.push(cur); return polys;
}
const inPoly = (pt, poly) => { let o = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) o = !o; } return o; };
const inEvenOdd = (pt, polys) => polys.reduce((a, p) => a ^ inPoly(pt, p), 0) === 1;
const H3POLYS = flatten(HEAD3);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const f = (n) => Math.round(n * 100) / 100;

// ---------- tiles ----------
const lin = (id, a, b, x2 = 1, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const rad = (id, stops, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, col, op = 1]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${op}"/>`).join('')}</radialGradient>`;
const tile = (fill) => `<rect width="64" height="64" rx="14" fill="${fill}"/>`;
const pearl = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${W}"/><stop offset=".45" stop-color="${c('sky', 4)}"/><stop offset=".75" stop-color="${c('violet', 5)}"/><stop offset="1" stop-color="${c('iris', 6)}"/></linearGradient>`;

// ---------- concepts: each returns {defs, tileFill, glyph(fillOrColour)} ----------
const C = [];
const add = (o) => C.push(o);

add({ id: 'c01', name: 'Falcon-style eagle', dir: 'Round-1 E1 in colour: the falcon you like, made an eagle', tie: 'Continuity with today\'s Eagle Eye icon', accent: 'iris',
  bg: (u) => ({ defs: lin('g' + u, c('iris', 9), c('iris', 3, true)), fill: `url(#g${u})` }),
  glyph: (col) => `<g transform="translate(5 5) scale(.84375)"><path fill="${col}" fill-rule="evenodd" d="${HEAD1}"/></g>` });

add({ id: 'c02', name: 'Aperture eye', dir: 'Abstract eye: an iris built like a camera aperture; the pupil is a six-blade opening', tie: 'Eagle Eye = seeing; Utopia sun disk as the iris', accent: 'cyan',
  bg: (u) => ({ defs: '', fill: INK }),
  glyph: (col, u = 'x') => { const cx = 32, cy = 32, R0 = 22, r = 8; let blades = '';
    for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3, a2 = a + Math.PI / 3; const p1 = [cx + r * Math.cos(a), cy + r * Math.sin(a)], p2 = [cx + R0 * Math.cos(a + .9), cy + R0 * Math.sin(a + .9)];
      blades += `<path d="M${f(p1[0])} ${f(p1[1])}L${f(p2[0])} ${f(p2[1])}" stroke="${INK}" stroke-width="1.6"/>`; }
    const hex = Array.from({ length: 6 }, (_, k) => { const a = (k * Math.PI) / 3; return `${f(cx + r * Math.cos(a))} ${f(cy + r * Math.sin(a))}`; }).join('L');
    return `<defs>${lin('ap' + u, c('cyan', 9), c('iris', 9))}</defs><circle cx="32" cy="32" r="${R0}" fill="${col === 'mono' ? 'currentColor' : `url(#ap${u})`}"/>${blades}<path d="M${hex}Z" fill="${INK}"/><circle cx="35.5" cy="28.5" r="2.2" fill="${W}"/>`; } });

add({ id: 'c03', name: 'Wing E', dir: 'Monogram: an E made of three swept wing feathers', tie: 'Letter mark for the whole Eagle family', accent: 'violet',
  bg: (u) => ({ defs: lin('g' + u, c('violet', 9), c('plum', 10, true)), fill: `url(#g${u})` }),
  glyph: (col) => `<path fill="${col}" d="M17 14h7v36h-7z M24 14h22c3 0 5 1 6 3l-4 5H24z M24 28.5h17c2.6 0 4.2 1 5 2.6l-3.4 4.4H24z M24 43h24c3 0 4.6 1 5.6 2.8L49.8 50H24z"/><path fill="${col}" opacity=".55" d="M46 14l9-2-3 5z M41 28.5l8-2-3 4.6z M48 43l9-2-3.4 4.8z"/>` });

add({ id: 'c04', name: 'Faceted eagle', dir: 'Geometric: the eagle head cut into flat facets in four tones of one colour', tie: 'Low-poly geometry = built, engineered; pyramid planes', accent: 'jade',
  bg: (u) => ({ defs: '', fill: INK }),
  glyph: (col) => { const P = { a: [14, 56], b: [10, 32], c: [20, 13], d: [38, 11], e: [53, 19], f: [55, 32], g: [49, 44], h: [47, 34], i: [34, 33], j: [28, 44], k: [34, 56], e2: [31, 24] };
    const tri = (x, y, z, s) => `<path d="M${P[x]}L${P[y]}L${P[z]}Z" fill="${col === 'mono' ? 'currentColor' : c('jade', s)}" ${col === 'mono' ? `opacity="${.5 + s / 24}"` : ''}/>`;
    return [tri('a', 'b', 'e2', 9), tri('b', 'c', 'e2', 10), tri('c', 'd', 'e2', 11), tri('d', 'e', 'e2', 12), tri('e', 'f', 'e2', 10), tri('f', 'h', 'e2', 9), tri('f', 'g', 'h', 11), tri('e2', 'h', 'i', 8), tri('a', 'e2', 'i', 7), tri('a', 'i', 'j', 9), tri('a', 'j', 'k', 8)].join('') + `<path d="M27 20L37 22L33 26Z" fill="${INK}"/>`; } });

add({ id: 'c05', name: 'Akhet eye', dir: 'Utopia\'s Akhet (two peaks, sun between) where the sun is an eagle\'s eye', tie: 'Direct child of the utopiamodels.ai mark: same peaks, same sun', accent: 'iris',
  bg: (u) => ({ defs: '', fill: INK }),
  glyph: (col, u = 'x') => `<defs>${pearl('pe' + u)}</defs><path d="M4 48L18 24L32 48M32 48L46 24L60 48" fill="none" stroke="${col === 'mono' ? 'currentColor' : W}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M15 29.5h6l-3-5z M43 29.5h6l-3-5z" fill="${col === 'mono' ? 'currentColor' : W}"/><circle cx="32" cy="33" r="11" fill="${col === 'mono' ? 'currentColor' : `url(#pe${u})`}"/><path d="M23.5 30.5L40.5 28C40 35 36 38.5 32 38.5C27.5 38.5 24 35.5 23.5 30.5Z" fill="${INK}"/><circle cx="33.5" cy="32.4" r="2.4" fill="${col === 'mono' ? 'currentColor' : c('iris', 9)}"/><path d="M2 48h60" stroke="${col === 'mono' ? 'currentColor' : W}" stroke-width="2" opacity=".5"/>` });

add({ id: 'c06', name: 'Sand eagle', dir: 'The eagle made of sand grains, lit by the guide light at its eye', tie: 'FLAG: the Utopia sand motif. Grains are pearl, lilac and blue (the light), never flat gold', accent: 'violet',
  bg: (u) => ({ defs: '', fill: c('slate', 1, true) }),
  glyph: (col, u = 'x') => { seed = 11; let dots = ''; const lit = [33, 24];
    for (let y = 8; y < 60; y += 1.9) for (let x = 6; x < 60; x += 1.9) { const p = [x + (rnd() - .5) * 1.4, y + (rnd() - .5) * 1.4]; if (!inEvenOdd(p, H3POLYS)) continue;
      const dist = Math.hypot(p[0] - lit[0], p[1] - lit[1]); const tone = dist < 9 ? W : dist < 18 ? c('sky', 7) : dist < 28 ? c('violet', 9) : c('iris', 10, true);
      dots += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(.55 + rnd() * .35)}" fill="${col === 'mono' ? 'currentColor' : tone}"/>`; }
    return `<defs>${rad('gl' + u, [[0, W, .9], [.35, c('sky', 6), .35], [1, c('iris', 9), 0]])}</defs><circle cx="33" cy="24" r="9" fill="url(#gl${u})"/>${dots}`; } });

add({ id: 'c07', name: 'Rising sun', dir: 'Eagle head rising through the sun disk over the horizon, with rays', tie: 'Utopia sun-and-rays and horizon scenes', accent: 'cyan',
  bg: (u) => ({ defs: lin('g' + u, c('indigo', 3, true), c('indigo', 1, true), 0, 1), fill: `url(#g${u})` }),
  glyph: (col, u = 'x') => { let rays = ''; for (let k = 0; k < 9; k++) { const a = Math.PI + (k + .5) * (Math.PI / 9); rays += `<path d="M${f(32 + 20 * Math.cos(a))} ${f(46 + 20 * Math.sin(a))}L${f(32 + 27 * Math.cos(a))} ${f(46 + 27 * Math.sin(a))}" stroke="${col === 'mono' ? 'currentColor' : c('cyan', 9)}" stroke-width="2" stroke-linecap="round"/>`; }
    return `<defs>${lin('su' + u, c('cyan', 9), c('iris', 9), 0, 1)}<clipPath id="cl${u}"><path d="M0 0h64v46H0z"/></clipPath></defs>${rays}<circle cx="32" cy="46" r="17" fill="${col === 'mono' ? 'currentColor' : `url(#su${u})`}" clip-path="url(#cl${u})"/><g clip-path="url(#cl${u})"><g transform="translate(17 22) scale(.5)"><path fill="${INK}" fill-rule="evenodd" d="${HEAD3}"/></g></g><path d="M6 46h52" stroke="${col === 'mono' ? 'currentColor' : W}" stroke-width="2.4" stroke-linecap="round"/>`; } });

add({ id: 'c08', name: 'Radar', dir: 'A radar sweep finding leads (blips); the sweep edge curves like a wing', tie: 'What Eagle Eye does: scans and finds', accent: 'jade',
  bg: (u) => ({ defs: '', fill: INK }),
  glyph: (col, u = 'x') => { const K = col === 'mono' ? 'currentColor' : c('jade', 9);
    return `<defs><linearGradient id="sw${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${K}" stop-opacity="0"/><stop offset="1" stop-color="${K}" stop-opacity=".85"/></linearGradient></defs>${[22, 15, 8].map((r) => `<circle cx="32" cy="32" r="${r}" fill="none" stroke="${K}" stroke-opacity=".45" stroke-width="1.6"/>`).join('')}<path d="M32 32L32 10C42 10 51 16 53 26C46 22 38 24 32 32Z" fill="url(#sw${u})"/><path d="M32 32L32 10" stroke="${col === 'mono' ? 'currentColor' : c('jade', 11, true)}" stroke-width="2.4" stroke-linecap="round"/><circle cx="44" cy="19" r="2.6" fill="${col === 'mono' ? 'currentColor' : W}"/><circle cx="21" cy="40" r="1.9" fill="${K}"/><circle cx="41" cy="44" r="1.6" fill="${K}"/><circle cx="32" cy="32" r="2.4" fill="${col === 'mono' ? 'currentColor' : W}"/>`; } });

add({ id: 'c09', name: 'Shield', dir: 'A badge with the eagle head cut out as negative space', tie: 'Trust, a seal of quality; works as a stamp on the site', accent: 'teal',
  bg: (u) => ({ defs: lin('g' + u, c('teal', 9), c('teal', 11, true)), fill: `url(#g${u})` }),
  glyph: (col) => `<path fill="${col}" fill-rule="evenodd" d="M32 6L54 13V31C54 45 44 54 32 59C20 54 10 45 10 31V13Z"/><g transform="translate(17 15) scale(.47)"><path fill="${col === W ? c('teal', 10, true) : INK}" fill-rule="evenodd" d="${HEAD3}"/></g>` });

add({ id: 'c10', name: 'Chevron wings', dir: 'Spread wings from the front, made of stacked chevrons: speed and lift', tie: 'Utopia steps scene, layered like the step pyramid', accent: 'violet',
  bg: (u) => ({ defs: lin('g' + u, c('violet', 9), c('crimson', 9)), fill: `url(#g${u})` }),
  glyph: (col) => [0, 1, 2].map((k) => { const y = 22 + k * 7.5, w = 26 - k * 6; return `<path fill="${col}" d="M32 ${y + 6}L${32 - w} ${y - 4}L${32 - w + 4} ${y + 2}L32 ${y + 13}L${32 + w - 4} ${y + 2}L${32 + w} ${y - 4}Z" opacity="${1 - k * .18}"/>`; }).join('') + `<circle cx="32" cy="17" r="4.6" fill="${col}"/><path d="M34.5 15.5l4 1.6-4 1.4z" fill="${col}"/>` });

add({ id: 'c11', name: 'Dot matrix', dir: 'Eagle head on a dot grid, one lit dot for the eye (Nothing-style)', tie: 'The Utopia hardware look (Nothing dot-matrix, 12-11 vision)', accent: 'iris',
  bg: (u) => ({ defs: '', fill: INK }),
  glyph: (col) => { let dots = ''; const step = 3.5, off = 4; let best = [1e9, 0, 0];
    for (let gy = 0; gy < 16; gy++) for (let gx = 0; gx < 16; gx++) { const q = [off + gx * step + step / 2, off + gy * step + step / 2]; const dd = Math.hypot(q[0] - 31, q[1] - 22.5); if (dd < best[0]) best = [dd, gx, gy]; }
    for (let gy = 0; gy < 16; gy++) for (let gx = 0; gx < 16; gx++) { const p = [off + gx * step + step / 2, off + gy * step + step / 2]; const on = inEvenOdd(p, H3POLYS);
      const eye = gx === best[1] && gy === best[2]; dots += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${eye ? 2.1 : on ? 1.4 : .5}" fill="${eye ? (col === 'mono' ? 'currentColor' : c('cyan', 9)) : col === 'mono' ? 'currentColor' : W}" opacity="${on || eye ? 1 : .18}"/>`; }
    return dots; } });

add({ id: 'c12', name: 'Monoline', dir: 'One continuous rounded stroke draws the head, brow and beak', tie: 'Utopia\'s builder\'s cord: one line, planned before built', accent: 'blue',
  bg: (u) => ({ defs: lin('g' + u, c('blue', 9), c('indigo', 10, true)), fill: `url(#g${u})` }),
  glyph: (col) => `<g transform="translate(4 4) scale(.875)" fill="none" stroke="${col}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 56C10 44 9 36 10 29C11 18 18 12 29 11.5C39 11 49 13 54 20C59 27 58 38 51 45C52 41 51 38 48 37L34 36C32 44 28 50 24 54"/><path d="M23 19L38 22.5C36 27 31 28 27.5 26.5"/></g>` });

add({ id: 'c13', name: 'Eagle pin', dir: 'A map pin whose head is the eagle: Eagle Eye finds where the leads are', tie: 'Product action (find), friendly at small sizes', accent: 'blue',
  bg: (u) => ({ defs: '', fill: INK }),
  glyph: (col) => `<path fill="${col === 'mono' ? 'currentColor' : c('blue', 9)}" d="M32 58C32 58 12 40 12 25C12 14 21 6 32 6C43 6 52 14 52 25C52 40 32 58 32 58Z"/><g transform="translate(17.5 11) scale(.45)"><path fill="${W}" fill-rule="evenodd" d="${HEAD3}"/></g>` });

add({ id: 'c14', name: 'Strata eagle', dir: 'The eagle head sliced into horizontal steps, like the step pyramid in sand', tie: 'Utopia steps/pyramid scenes; reads as layers of data', accent: 'cyan',
  bg: (u) => ({ defs: '', fill: INK }),
  glyph: (col, u = 'x') => `<defs><mask id="st${u}">${Array.from({ length: 11 }, (_, k) => `<rect x="0" y="${6 + k * 5}" width="64" height="3.6" fill="${W}"/>`).join('')}</mask>${lin('sg' + u, c('cyan', 8), c('iris', 9), 0, 1)}</defs><g mask="url(#st${u})"><g transform="translate(5 5) scale(.84375)"><path fill="${col === 'mono' ? 'currentColor' : `url(#sg${u})`}" fill-rule="evenodd" d="${HEAD3}"/></g></g>` });

// ---------- render ----------
let uid = 0;
const icon = (k, variant = 'eye') => { const u = k.id + variant + (uid++); const b = k.bg(u);
  let fill = b.fill, glyphCol = W, extra = '', defs = b.defs;
  let g = k.glyph(glyphCol, u);
  const badge = (inner, bgc) => `<circle cx="52" cy="52" r="10" fill="${bgc}" stroke="${INK}" stroke-width="2.5"/>${inner}`;
  if (variant === 'live') extra += `<circle cx="53" cy="11" r="6" fill="${c('red', 9)}" stroke="${INK}" stroke-width="2.5"/>`;
  if (variant === 'agent') extra += badge(`<path d="M47.5 48l4.5 4-4.5 4M53.5 56.5h4" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`, W);
  if (variant === 'services') extra += badge(`<path d="M52 46.5v11M46.5 52h11" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`, c('slate', 12, true));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs>${defs}</defs>${tile(fill)}${g}${extra}</svg>`; };
const glyphOnly = (k) => { const u = k.id + 'gl' + (uid++); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${k.glyph(W, u)}</svg>`; };
fs.mkdirSync(outDir + '/marks', { recursive: true });
const out = C.map((k) => { const v = {}; for (const variant of ['eye', 'live', 'agent', 'services']) { v[variant] = icon(k, variant); fs.writeFileSync(`${outDir}/marks/${k.id}-${variant}.svg`, v[variant] + '\n'); }
  const glyph = glyphOnly(k); fs.writeFileSync(`${outDir}/marks/${k.id}-glyph.svg`, glyph + '\n');
  return { id: k.id, name: k.name, direction: k.dir, utopia: k.tie, accent: k.accent, icons: v, glyph }; });
fs.writeFileSync(outDir + '/concepts.json', JSON.stringify(out));
console.log('concepts', out.length);
