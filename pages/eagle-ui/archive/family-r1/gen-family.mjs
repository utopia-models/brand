// gen-family.mjs: write the Eagle family marks kit (fleet#18945) to packages/eagle-ui/logo/marks/family-r1-n1/, in the file layout
// eagle-ui-work/logo-design/rollout.mjs reads: hero (detailed craft, PNG in an SVG), flat and fav16 (plain cut, pale gold on night),
// lockups (no tile: bronze for light pages, pale gold for dark), og, mono, adaptive foreground, plus the written wing for the
// Eagle Eye top bar. Colours come from packages/tokens/src/eagle.json `family` and crafts.json; none is typed here.
// usage: node eagle-ui-work/logo-design/family/gen-family.mjs <tools dir>
//   tools dir: `npm i sharp@0.33 fontkit@2 geist@1` plus playwright (e.g. a link to /srv/playwright-mcp/node_modules/playwright);
//   browsers from PLAYWRIGHT_BROWSERS_PATH (here /srv/ms-playwright). Chromium: marks.html needs canvas ctx.filter.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { MARKS, WING_BOX, wing } from './plain.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../..');
const toolsDir = process.argv[2]; if (!toolsDir) { console.error('usage: gen-family.mjs <tools dir>'); process.exit(2); }
const req = createRequire(path.resolve(toolsDir, 'node_modules', 'x.js')), sharp = req('sharp'), { chromium } = req('playwright');
const fam = JSON.parse(fs.readFileSync(path.join(root, 'packages/tokens/src/eagle.json'), 'utf8')).family;
const tones = JSON.parse(fs.readFileSync(path.join(here, 'crafts.json'), 'utf8')).tones.map((t) => (t.startsWith('token:') ? fam[t.slice(6)] : t));
const GOLD = fam['pale-gold'], BRONZE = fam.bronze, NIGHT = fam.night;
const PRODUCTS = [{ id: 'eye', name: 'Eagle Eye' }, { id: 'live', name: 'Eagle Live' }, { id: 'kit', name: 'Resource Kit' }];
const kd = path.join(root, 'packages/eagle-ui/logo/marks/family-r1-n1'); fs.rmSync(kd, { recursive: true, force: true }); fs.mkdirSync(kd, { recursive: true });
const W = (n, x) => fs.writeFileSync(path.join(kd, n), x + '\n'), f2 = (v) => (Math.round(v * 100) / 100).toString();
const SVG = 'xmlns="http://www.w3.org/2000/svg"';

// plain cuts: one colour; a cut is painted in the ground colour (solid) or punched out through a mask (transparent ground)
const el = (o, color) => (o.w ? `<path fill="none" stroke="${color}" stroke-width="${o.w}"${o.plain ? '' : ' stroke-linecap="round"'} d="${o.d}"/>`
  : `<path fill-rule="evenodd"${color ? ` fill="${color}"` : ''} d="${o.d}"/>`);
const fit = (id, T) => { const [x0, y0, x1, y1] = MARKS[id].box, s = T / Math.max(x1 - x0, y1 - y0); return `translate(${f2(32 - s * (x0 + x1) / 2)} ${f2(32 - s * (y0 + y1) / 2)}) scale(${f2(s * 1000) / 1000})`; };
const solid = (id, T, gold, ground) => `<g transform="${fit(id, T)}">${MARKS[id].ops.map((o) => el(o, o.cut ? ground : gold)).join('')}</g>`;
const masked = (id, T, color, attrs = '') => `<g transform="${fit(id, T)}"${attrs}><mask id="cut-${id}" maskUnits="userSpaceOnUse" x="-40" y="-40" width="320" height="320">`
  + `${MARKS[id].ops.map((o) => el(o, o.cut ? 'black' : 'white')).join('')}</mask><g mask="url(#cut-${id})">${MARKS[id].ops.filter((o) => !o.cut).map((o) => el(o, color)).join('')}</g></g>`;
const TILE = `<rect width="64" height="64" rx="14" fill="${NIGHT}"/>`; // the exact tile rollout.mjs strips for the adaptive foreground

// fav16: the plain cut rasterised at 16 px, thresholded to whole pixels (pixel art, as the earlier kits), one colour on night
const ON = 90; // coverage (of 255) that lights a pixel: low enough to keep the woven star's thin strands
async function fav16(id) {
  const { data } = await sharp(Buffer.from(`<svg ${SVG} viewBox="0 0 64 64" width="16" height="16">${masked(id, 63, "white")}</svg>`)).resize(16, 16).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let rects = '';
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    if (data[(y * 16 + x) * 4 + 3] < ON) continue; let n = 1; while (x + n < 16 && data[(y * 16 + x + n) * 4 + 3] >= ON) n++;
    rects += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${GOLD}"/>`; x += n - 1;
  }
  return `<svg ${SVG} viewBox="0 0 16 16" shape-rendering="crispEdges"><rect width="16" height="16" rx="3" fill="${NIGHT}"/>${rects}</svg>`;
}

// detailed crafts: marks.html in headless Chromium, 1024 px on night, then palette PNG
const browser = await chromium.launch(); const page = await browser.newPage();
await page.goto(pathToFileURL(path.join(here, 'marks.html')).href);
const hero = {};
for (const p of PRODUCTS) {
  const url = await page.evaluate(([id, pal]) => window.render(id, pal), [p.id, { ink: NIGHT, tones }]);
  hero[p.id] = (await sharp(Buffer.from(url.split(',')[1], 'base64')).png({ palette: true, colours: 256, compressionLevel: 9, effort: 10 }).toBuffer()).toString('base64');
}
await browser.close();

// words as outlines (Geist SemiBold), so a lockup needs no font
const font = req('fontkit').openSync(path.resolve(toolsDir, 'node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.ttf'));
const word = (text, size) => { const run = font.layout(text), sc = size / font.unitsPerEm; let x = 0, d = ''; run.glyphs.forEach((gl, i) => { d += gl.path.scale(sc, -sc).translate(x, 0).toSVG(); x += run.positions[i].xAdvance * sc - 0.02 * size; }); return { d, w: x + 0.02 * size }; };
const [, , ww, wh] = WING_BOX.split(' ').map(Number), WING_W = f2(36 * ww / wh);
const INK = { dark: fam['night-ink'], light: fam.ink }, MARK = { dark: GOLD, light: BRONZE };

for (const p of PRODUCTS) {
  const img = (x, y, s) => `<image x="${x}" y="${y}" width="${s}" height="${s}" href="data:image/png;base64,${hero[p.id]}"/>`;
  W(`hero-${p.id}.svg`, `<svg ${SVG} viewBox="0 0 64 64">${img(0, 0, 64)}</svg>`);
  W(`flat-${p.id}.svg`, `<svg ${SVG} viewBox="0 0 64 64">${TILE}${solid(p.id, 50, GOLD, NIGHT)}</svg>`);
  W(`fav16-${p.id}.svg`, await fav16(p.id));
  for (const m of ['dark', 'light']) {
    // Eagle Eye's lockup is the top-bar logo: the written wing (chosen for the Eagle Eye top bar) and the name
    const sign = p.id === 'eye' ? `<svg x="0" y="2" width="${WING_W}" height="36" viewBox="${WING_BOX}">${wing(MARK[m])}</svg>`
      : `<svg x="0" y="4" width="32" height="32" viewBox="0 0 64 64">${masked(p.id, 60, MARK[m])}</svg>`;
    const x0 = p.id === 'eye' ? Math.ceil(+WING_W) + 10 : 42, wd = word(p.name, 22), Wd = Math.ceil(x0 + wd.w + 2);
    W(`lockup-${p.id}-${m}.svg`, `<svg ${SVG} viewBox="0 0 ${Wd} 40" width="${Wd}" height="40">${sign}<path fill="${INK[m]}" transform="translate(${x0} ${f2(20 + 22 * 0.36)})" d="${wd.d}"/></svg>`);
  }
  const big = word(p.name, 96), sub = word('Utopia Models', 34);
  W(`og-${p.id}.svg`, `<svg ${SVG} viewBox="0 0 1200 630" width="1200" height="630"><rect width="1200" height="630" fill="${NIGHT}"/>${img(110, 165, 300)}`
    + `<path fill="${INK.dark}" transform="translate(470 ${f2(315 + 96 * 0.36)})" d="${big.d}"/><path fill="${INK.dark}" fill-opacity="0.7" transform="translate(472 ${f2(400 + 34 * 0.36)})" d="${sub.d}"/></svg>`);
}
W('mono.svg', `<svg ${SVG} viewBox="0 0 64 64"><g fill="currentColor">${masked('eye', 50, null)}</g></svg>`);
W('adaptive-foreground.svg', `<svg ${SVG} viewBox="0 0 108 108"><g transform="translate(25.2 25.2) scale(0.9)">${masked('eye', 50, GOLD)}</g></svg>`);
for (const [n, c] of [['bronze', BRONZE], ['gold', GOLD]]) W(`wing-${n}.svg`, `<svg ${SVG} viewBox="${WING_BOX}" width="${Math.round(ww / 50)}" height="${Math.round(wh / 50)}">${wing(c)}</svg>`);

const PORTED = 'Ported from the private design studio (fleet#18945): ';
W('kit.json', JSON.stringify({
  id: 'family-r1/n1', name: 'Family r1', background: NIGHT, products: PRODUCTS,
  meaning: {
    eye: 'The curved eagle, ʿuqāb, in gold sand: sight as baṣīra, insight, not only the eye.',
    live: 'Seven eagle feathers standing at the heights of a voice, carved in gold: the call, heard.',
    kit: 'The woven eight-point star of tilework, two squares over and under, engraved; not the Rub el Hizb.',
  },
  source: {
    eye: `${PORTED}the eagle relief in craft sand; the plain eagle cut; the top-bar wing, feathers drawn from the word ʿuqāb in the Amiri typeface (SIL Open Font License 1.1, https://github.com/aliftype/amiri), kept as paths.`,
    live: `${PORTED}the voice-feathers relief in craft carved; the plain voice-feathers cut.`,
    kit: `${PORTED}the woven-star relief in craft engraved; the plain woven-star cut.`,
  },
  topbar: { eye: ['wing-bronze.svg', 'wing-gold.svg'] },
  generated_by: 'eagle-ui-work/logo-design/family/gen-family.mjs',
}, null, 1));
console.log('family kit ->', path.relative(root, kd));
