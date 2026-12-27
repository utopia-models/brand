// rollout.mjs: export the CURRENT Eagle mark to every place that shows it, so a future switch is one id plus one rerun.
// Tyler 12-14: "Let's go with 39 ... I want everything saved because I may change things up later", then "let's go with 4639"
// (#46, #39 engraved). The current mark is `current` in pages/eagle-ui/archive/rounds.json (e.g. "twin-r3/n46"); its kit is
// packages/eagle-ui/logo/marks/<round>-n<num>/ (built by gen-twin.mjs --kit <num> when missing).
// usage:
//   node eagle-ui-work/logo-design/rollout.mjs <tools dir> [<repo>=<clone dir> ...]
//     always: rasterise the kit into packages/eagle-ui/logo/current/ (this repo)
//     each <repo>=<dir>: copy the files rollout-targets.json lists for that repo into the clone (then commit there by its own PR)
//   tools dir: a folder with `npm i fontkit@2 sharp@0.33 @radix-ui/colors@3 geist@1`
// Prior art: Android adaptive icons (https://developer.android.com/develop/ui/views/launch/icon_design_adaptive), the web app
// manifest icon set (https://developer.mozilla.org/en-US/docs/Web/Manifest/icons), Open Graph 1200x630 (https://ogp.me/).
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..');
const [toolsDir, ...repoArgs] = process.argv.slice(2);
if (!toolsDir) { console.error('usage: rollout.mjs <tools dir> [<repo>=<clone dir> ...]'); process.exit(2); }
const sharp = createRequire(path.resolve(toolsDir, 'node_modules', 'x.js'))('sharp');
const rounds = JSON.parse(fs.readFileSync(path.join(root, 'pages/eagle-ui/archive/rounds.json'), 'utf8'));
// "current" is one id per product: { "eagle": "twin-r3/n46", "eagle-live": "live-marks-r2/L9" } (a string = every product)
const curAll = typeof rounds.current === 'string' ? { eagle: rounds.current } : rounds.current || {}; const cur = curAll.eagle;
if (!cur) throw new Error('rounds.json has no current Eagle mark');
const liveOpt = curAll['eagle-live'] ? curAll['eagle-live'].split('/')[1] : null;
if (curAll['eagle-live'] && !rounds.rounds.some((r) => r.id === curAll['eagle-live'].split('/')[0])) throw new Error(`current eagle-live ${curAll['eagle-live']}: round is not in the archive`);
const [roundId, item] = cur.split('/'), num = +item.replace(/^n/, '');
if (!rounds.rounds.some((r) => r.id === roundId)) throw new Error(`current ${cur}: round ${roundId} is not in the archive (archive first)`);
const kitDir = path.join(root, `packages/eagle-ui/logo/marks/${roundId}-n${num}${liveOpt ? '-' + liveOpt : ''}`);
if (!fs.existsSync(path.join(kitDir, 'kit.json'))) {
  if (!roundId.startsWith('twin-')) throw new Error(`no kit for ${cur} and no kit builder for round ${roundId}`);
  execFileSync('node', [path.join(here, 'gen-twin.mjs'), toolsDir, root, '--kit', String(num), ...(liveOpt ? [liveOpt] : [])], { stdio: 'inherit' });
}
const kit = JSON.parse(fs.readFileSync(path.join(kitDir, 'kit.json'), 'utf8'));
const out = path.join(root, 'packages/eagle-ui/logo/current'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const svg = (n) => fs.readFileSync(path.join(kitDir, n));
const png = (buf, w, h = w, nearest = false) => sharp(buf, { density: Math.max(72, 72 * w / 64) }).resize(w, h, nearest ? { kernel: 'nearest' } : {}).png().toBuffer();
const put = (rel, buf) => { fs.mkdirSync(path.dirname(path.join(out, rel)), { recursive: true }); fs.writeFileSync(path.join(out, rel), buf); };
// ICO with PNG payloads (Windows Vista+ and every browser read PNG-in-ICO)
const ico = (pngs) => { const head = Buffer.alloc(6 + 16 * pngs.length); head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4); let off = head.length;
  pngs.forEach(([size, b], i) => { const o = 6 + i * 16; head.writeUInt8(size % 256, o); head.writeUInt8(size % 256, o + 1); head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(b.length, o + 8); head.writeUInt32LE(off, o + 12); off += b.length; });
  return Buffer.concat([head, ...pngs.map((p) => p[1])]); };
// The phone apps' launcher and splash art (fleet#19180). A launcher icon is about 150 real px, so the detailed cut holds there
// (R9). The kit's hero is that cut on night: key the night out, then fit the mark inside Android's adaptive safe zone, a
// centred circle 66/108 of the canvas (https://developer.android.com/develop/ui/views/launch/icon_design_adaptive).
const APPS = ['eye', 'live'], SAFE = 66 / 108;
const BRONZE = JSON.parse(fs.readFileSync(path.join(root, 'packages/tokens/src/eagle.json'), 'utf8')).family.bronze;
async function keyOut(buf, bg) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const b = [1, 3, 5].map((i) => parseInt(bg.slice(i, i + 2), 16));
  for (let i = 0; i < data.length; i += 4) {
    // distance from the ground: 4 or less is ground, 48 or more is ink; between is an anti-aliased edge (un-blended)
    const a = Math.min(1, Math.max(0, (Math.max(...b.map((v, k) => Math.abs(data[i + k] - v))) - 4) / 44));
    for (let k = 0; k < 3; k++) data[i + k] = a ? Math.min(255, Math.max(0, Math.round(b[k] + (data[i + k] - b[k]) / a))) : 0;
    data[i + 3] = Math.round(a * 255);
  }
  return sharp(data, { raw: info }).png().toBuffer();
}
// one exact colour after resampling (the filter's ringing moves edge RGB; the shape is the alpha)
async function paint(buf, colour) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) [1, 3, 5].forEach((o, k) => { data[i + k] = parseInt(colour.slice(o, o + 2), 16); });
  return sharp(data, { raw: info }).png().toBuffer();
}
async function inSafeZone(buf, size) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const at = []; let x0 = info.width, y0 = info.height, x1 = 0, y1 = 0;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    if (data[(y * info.width + x) * 4 + 3] <= 8) continue;
    at.push([x, y]); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + 1); y1 = Math.max(y1, y + 1);
  }
  let r = 0; for (const [x, y] of at) r = Math.max(r, Math.hypot(x + 0.5 - (x0 + x1) / 2, y + 0.5 - (y0 + y1) / 2));
  const k = (SAFE * size / 2 - 1.5) / r, w = Math.round((x1 - x0) * k), h = Math.round((y1 - y0) * k);
  const mark = await sharp(buf).extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }).resize(w, h).png().toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: mark, left: Math.round((size - w) / 2), top: Math.round((size - h) / 2) }]).png().toBuffer();
}
for (const p of kit.products) {
  const d = p.id === 'eye' ? '' : `products/${p.id}/`, d2 = `products/${p.id}/`;
  const hero = svg(`hero-${p.id}.svg`), flat = svg(`flat-${p.id}.svg`), f16 = svg(`fav16-${p.id}.svg`);
  const files = { 'icon-512.png': await png(hero, 512), 'icon-192.png': await png(hero, 192), 'flat-512.png': await png(flat, 512), 'flat-192.png': await png(flat, 192),
    'favicon-32.png': await png(flat, 32), 'favicon-16.png': await sharp(f16, { density: 72 }).resize(16, 16, { kernel: 'nearest' }).png().toBuffer(),
    'apple-touch-icon.png': await png(hero, 180), 'og.png': await sharp(svg(`og-${p.id}.svg`)).resize(1200, 630).png().toBuffer() };
  files['favicon.ico'] = ico([[16, files['favicon-16.png']], [32, files['favicon-32.png']], [48, await png(flat, 48)]]);
  files['favicon-48.png'] = await png(flat, 48); files['favicon-64.png'] = await png(flat, 64); files['icon-1024.png'] = await png(hero, 1024);
  const glyphOnly = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108"><g transform="translate(25.2 25.2) scale(0.9)">${flat.toString().replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<rect width="64" height="64" rx="14" fill="[^"]+"\/>/, '')}</g></svg>`);
  files['adaptive-foreground-1024.png'] = await sharp(glyphOnly, { density: 72 * 1024 / 108 }).resize(1024, 1024).png().toBuffer();
  const launcher = APPS.includes(p.id) ? await keyOut(Buffer.from(/base64,([^"]+)"/.exec(hero.toString())[1], 'base64'), kit.background) : null;
  if (launcher) for (const [n, s] of [['adaptive-foreground-1024.png', 1024], ['adaptive-foreground.png', 432]]) files[n] = await inSafeZone(launcher, s);
  files['maskable-512.png'] = await sharp({ create: { width: 512, height: 512, channels: 4, background: kit.background } }).composite([{ input: await sharp(glyphOnly, { density: 72 * 512 / 108 }).resize(512, 512).png().toBuffer() }]).png().toBuffer();
  files['maskable-192.png'] = await sharp(files['maskable-512.png']).resize(192, 192).png().toBuffer();
  // the product's own monochrome (Android 13 themed icon) and notification icon: its plain cut with the tile stripped, in
  // white; the cuts painted in the tile colour become holes (a mask, as in mono.svg), since Android reads only the alpha
  const cut = flat.toString().replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<rect width="64" height="64" rx="14" fill="[^"]+"\/>/, '')
    .replace(/(fill|stroke)="(#[0-9a-fA-F]{3,8})"/g, (_, k, c) => `${k}="${c.toUpperCase() === kit.background.toUpperCase() ? 'black' : 'white'}"`);
  const plainMono = `<mask id="cut-${p.id}" maskUnits="userSpaceOnUse" x="-16" y="-16" width="96" height="96">${cut}</mask><rect x="-16" y="-16" width="96" height="96" fill="white" mask="url(#cut-${p.id})"/>`;
  files['adaptive-mono-1024.png'] = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108"><g transform="translate(25.2 25.2) scale(0.9)">${plainMono}</g></svg>`), { density: 72 * 1024 / 108 }).resize(1024, 1024).png().toBuffer();
  files['notification-96.png'] = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${plainMono}</svg>`), { density: 72 * 96 / 64 }).resize(96, 96).png().toBuffer();
  // the splash on ivory: the plain cut in bronze (pale gold on ivory is 1.21:1)
  if (launcher) files['splash-ivory-1024.png'] = await paint(await inSafeZone(await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${plainMono.replace('fill="white" mask=', `fill="${BRONZE}" mask=`)}</svg>`), { density: 72 * 1024 / 64 }).resize(1024, 1024).png().toBuffer(), 1024), BRONZE);
  files['icon-big.ico'] = ico([[16, files['favicon-16.png']], [24, await png(flat, 24)], [32, files['favicon-32.png']], [48, files['favicon-48.png']], [64, files['favicon-64.png']], [256, await png(hero, 256)]]);
  for (const [n, b] of Object.entries(files)) { put(d2 + n, b); if (d === '' && !/^(adaptive-mono|notification)-/.test(n)) put(n, b); } // root mono files: mono.svg, below
  for (const [n, src] of [['icon.svg', `hero-${p.id}.svg`], ['icon-flat.svg', `flat-${p.id}.svg`], ['favicon.svg', `flat-${p.id}.svg`], ['lockup-dark.svg', `lockup-${p.id}-dark.svg`], ['lockup-light.svg', `lockup-${p.id}-light.svg`], ['og.svg', `og-${p.id}.svg`]]) {
    put(d2 + n, svg(src)); if (d === '') put(n, svg(src)); }
}
for (const n of Object.values(kit.topbar || {}).flat()) put(n, svg(n)); // the Eagle Eye top-bar wing, bronze (ivory) and gold (night)
put('mono.svg', svg('mono.svg'));
// the root launcher art is the eye's detailed foreground, written above; its SVG wraps the same pixels
put('adaptive-foreground.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108"><image width="108" height="108" href="data:image/png;base64,${fs.readFileSync(path.join(out, 'adaptive-foreground.png')).toString('base64')}"/></svg>\n`);
put('mono-432.png', await sharp(Buffer.from(svg('mono.svg').toString().replace('currentColor', 'white')), { density: 72 * 432 / 64 }).resize(432, 432).png().toBuffer());
const monoAd = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108"><g transform="translate(25.2 25.2) scale(0.9)" color="white">${svg('mono.svg').toString().replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</g></svg>`);
put('adaptive-mono.svg', monoAd); put('adaptive-mono-1024.png', await sharp(monoAd, { density: 72 * 1024 / 108 }).resize(1024, 1024).png().toBuffer());
put('notification-96.png', await sharp(Buffer.from(svg('mono.svg').toString().replace('currentColor', 'white')), { density: 72 * 96 / 64 }).resize(96, 96).png().toBuffer());
put('android-background-1024.png', await sharp({ create: { width: 1024, height: 1024, channels: 4, background: kit.background } }).png().toBuffer());
put('splash-1024.png', await sharp({ create: { width: 1024, height: 1024, channels: 4, background: kit.background } }).composite([{ input: await png(svg('flat-eye.svg'), 384), left: 320, top: 320 }]).png().toBuffer());
fs.writeFileSync(path.join(out, 'current.json'), JSON.stringify({ current: curAll, kit: path.relative(root, kitDir), name: kit.name, background: kit.background, generated_by: 'eagle-ui-work/logo-design/rollout.mjs' }, null, 1) + '\n');
console.log('current mark', cur, '->', path.relative(root, out));
// copy into other repos' clones per rollout-targets.json
const targets = JSON.parse(fs.readFileSync(path.join(here, 'rollout-targets.json'), 'utf8'));
for (const a of repoArgs) { const [repo, dir] = a.split('='); const list = targets.repos[repo]; if (!list) throw new Error(`no targets for repo ${repo}`);
  for (const t of list) { const src = path.join(out, t.from), dst = path.join(dir, t.path); if (!fs.existsSync(src)) throw new Error(`${repo}: ${t.from} is not in the current kit`);
    fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst); }
  console.log(repo, list.length, 'files'); }
