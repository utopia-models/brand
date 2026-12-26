// gen-family.test.mjs: checks the family marks kit (fleet#18945) that gen-family.mjs writes.
// run: node --test eagle-ui-work/logo-design/family/gen-family.test.mjs   (after: node eagle-ui-work/logo-design/family/gen-family.mjs <tools dir>)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../..');
const kitDir = path.join(root, 'packages/eagle-ui/logo/marks/family-r1-n1');
const fam = JSON.parse(fs.readFileSync(path.join(root, 'packages/tokens/src/eagle.json'), 'utf8')).family;
const up = (c) => c.toUpperCase();
const read = (n) => fs.readFileSync(path.join(kitDir, n), 'utf8');
const kit = () => JSON.parse(read('kit.json'));
// the colours a file paints with: fill, stroke and stop colours outside <mask> (a mask's white and black are coverage, not paint)
const noMask = (svg) => svg.replace(/<mask[\s\S]*?<\/mask>/g, '');
// paint values that are not a hex colour (white, currentColor, url(#x)); `none` is fine
const oddPaints = (svg) => [...noMask(svg).matchAll(/(?:fill|stroke|stop-color)="([^"]*)"/g)].map((m) => m[1]).filter((v) => v !== 'none' && !/^#[0-9a-fA-F]{3,8}$/.test(v));
// <path>s that would paint in the default black: no fill of their own and none inherited from an open <g>/<svg>
function unfilledPaths(svg) {
  const stack = [], bad = [];
  for (const m of noMask(svg).matchAll(/<(\/?)(\w+)([^>]*?)(\/?)>/g)) {
    const [, close, tag, attrs, self] = m, fill = /\sfill="([^"]*)"/.exec(attrs);
    if (close) { stack.pop(); continue; }
    if (tag === 'path' && !fill && !stack.some((f) => f)) bad.push(m[0].slice(0, 60));
    if (!self) stack.push(fill ? fill[1] : null);
  }
  return bad;
}
const paints = (svg) => new Set([...svg.replace(/<mask[\s\S]*?<\/mask>/g, '').matchAll(/(?:fill|stroke|stop-color)="(#[0-9a-fA-F]{3,8})"/g)].map((m) => up(m[1])));

test('kit_has_three_products', () => {
  const ids = kit().products.map((p) => p.id);
  assert.deepEqual(ids, ['eye', 'live', 'kit']);
  assert.ok(!ids.includes('agent'));
});

test('every_rollout_file_exists', () => {
  const want = ['mono.svg', 'adaptive-foreground.svg', 'wing-bronze.svg', 'wing-gold.svg'];
  for (const { id } of kit().products) want.push(`hero-${id}.svg`, `flat-${id}.svg`, `fav16-${id}.svg`, `og-${id}.svg`, `lockup-${id}-dark.svg`, `lockup-${id}-light.svg`);
  for (const n of want) assert.ok(fs.existsSync(path.join(kitDir, n)), `missing ${n}`);
});

test('plain_cut_is_one_colour', () => {
  for (const { id } of kit().products) for (const n of [`flat-${id}.svg`, `fav16-${id}.svg`]) {
    const svg = read(n), c = paints(svg);
    c.delete(up(fam.night));
    assert.deepEqual([...c], [up(fam['pale-gold'])], `${n} paints ${[...c]}`);
    assert.ok(!/<image\b/.test(svg), `${n} holds an <image>`);
    assert.deepEqual(oddPaints(svg), [], `${n} paints with a non-hex value`);
    assert.deepEqual(unfilledPaths(svg), [], `${n} has a path with no fill`);
  }
});

test('lockups_have_no_tile', () => {
  for (const { id } of kit().products) for (const m of ['dark', 'light']) {
    const n = `lockup-${id}-${m}.svg`, svg = read(n);
    assert.ok(!/<rect\b/.test(svg.replace(/<mask[\s\S]*?<\/mask>/g, '')), `${n} has a <rect> (a tile)`);
    const c = paints(svg), mark = m === 'light' ? fam.bronze : fam['pale-gold'], other = m === 'light' ? fam['pale-gold'] : fam.bronze;
    assert.ok(c.has(up(mark)), `${n} does not use ${mark}`);
    assert.ok(!c.has(up(other)), `${n} uses ${other}`);
  }
});

test('eye_only_imagery', async () => {
  const plain = await import(path.join(here, 'plain.mjs'));
  const eagle = plain.EAGLE.slice(0, 40), wing = plain.WING.map((d) => d.slice(0, 40));
  for (const n of ['flat-live.svg', 'flat-kit.svg']) {
    const svg = read(n);
    assert.ok(!svg.includes(eagle), `${n} holds the eagle`);
    for (const w of wing) assert.ok(!svg.includes(w), `${n} holds the wing`);
  }
  assert.ok(read('flat-eye.svg').includes(eagle), 'flat-eye.svg should hold the eagle (else this check proves nothing)');
  assert.ok(read('wing-gold.svg').includes(wing[0]), 'wing-gold.svg should hold the wing');
});

// the written wing must sit wholly inside its viewBox (the original box cut off the dot under the third word): no ink on the edge
let sharp = null; try { sharp = (await import('sharp')).default; } catch { /* sharp not installed: skip */ }
test('wing_not_clipped', { skip: !sharp && 'sharp not installed' }, async () => {
  for (const n of ['wing-gold.svg', 'wing-bronze.svg']) {
    const { data, info } = await sharp(Buffer.from(read(n)), { density: 288 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const a = (x, y) => data[(y * info.width + x) * 4 + 3];
    for (let x = 0; x < info.width; x++) assert.ok(!a(x, 0) && !a(x, info.height - 1), `${n} has ink on the top or bottom edge`);
    for (let y = 0; y < info.height; y++) assert.ok(!a(0, y) && !a(info.width - 1, y), `${n} has ink on the left or right edge`);
  }
});

// every product's monochrome and notification icon is its own plain cut (rollout.mjs writes them); Eagle Live's phone
// icon must not show the eye's eagle (fleet#19106)
const cur = path.join(root, 'packages/eagle-ui/logo/current');
const pngSize = (buf) => (assert.equal(buf.toString('latin1', 1, 4), 'PNG'), [buf.readUInt32BE(16), buf.readUInt32BE(20)]);
test('live has its own adaptive mono', () => {
  for (const { id } of kit().products) for (const [n, s] of [['adaptive-mono-1024.png', 1024], ['notification-96.png', 96]]) {
    const f = path.join(cur, 'products', id, n);
    assert.ok(fs.existsSync(f), `missing products/${id}/${n}`);
    assert.deepEqual(pngSize(fs.readFileSync(f)), [s, s], `products/${id}/${n} size`);
  }
  for (const n of ['adaptive-mono-1024.png', 'notification-96.png'])
    assert.ok(!fs.readFileSync(path.join(cur, 'products/live', n)).equals(fs.readFileSync(path.join(cur, 'products/eye', n))), `live ${n} is the eye's`);
  const targets = JSON.parse(fs.readFileSync(path.join(here, '../rollout-targets.json'), 'utf8'));
  const t = targets.repos['eagle-live'].find((x) => x.path === 'mobile/assets/icon-mono.png');
  assert.equal(t && t.from, 'products/live/adaptive-mono-1024.png');
});

test('lint_clean', () => {
  const r = spawnSync(process.execPath, ['scripts/brand-lint.mjs', '--root', '.'], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
