// brand-lint fixtures (UTO-19958): a bare `--x: R G B;` triple is gold only inside the agreed band (hue 35-55, sat > 40%,
// light 35-75%). 241 232 218 (warm off-white, tyleryouk-site clients ink) passes; 212 169 78 (#d4a94e) and #d4a94e fail.
// Run: node --test scripts/brand-lint.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const LINT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'brand-lint.mjs');
function lint(css) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-lint-'));
  fs.writeFileSync(path.join(dir, 'site.css'), css);
  fs.writeFileSync(path.join(dir, '.brand-lint-baseline.json'), JSON.stringify({ 'site.css': 99 }));
  const r = spawnSync(process.execPath, [LINT, '--root', dir, '--json'], { encoding: 'utf8' });
  return JSON.parse(r.stdout).gold;
}
test('warm off-white triple 241 232 218 is not gold', () => assert.equal(lint(':root{--ink-rgb: 241 232 218;}').length, 0));
test('gold triple 212 169 78 (#d4a94e) is gold', () => assert.equal(lint(':root{--x: 212 169 78;}').length, 1));
test('#d4a94e hex is gold', () => assert.ok(lint(':root{--a: #d4a94e;}').length >= 1));
test('amber button triple 235 157 42 is gold', () => assert.equal(lint(':root{--orange: 235 157 42;}').length, 1));

// familyGoldAllow (#18945): in a listed file only the family's named golds pass rule G. Each "still fails" case also holds a
// family gold, so it proves the one finding is the other colour.
function family(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-lint-'));
  for (const [f, src] of Object.entries(files)) fs.writeFileSync(path.join(dir, f), src);
  fs.writeFileSync(path.join(dir, '.brand-lint.json'), JSON.stringify({ familyGoldAllow: Object.keys(files).filter((f) => f.startsWith('a.')) }));
  fs.writeFileSync(path.join(dir, '.brand-lint-baseline.json'), JSON.stringify({ 'a.css': 99, 'b.css': 99 }));
  const r = spawnSync(process.execPath, [LINT, '--root', dir, '--json'], { encoding: 'utf8' });
  return { status: r.status, gold: JSON.parse(r.stdout).gold.map((g) => [g.file, g.text]) };
}
test('familyGold_allows_pale_gold', () => {
  const r = family({ 'a.css': ':root{--accent:#EBE2C2;--b:#ebe2c280;--c:rgba(235, 226, 194, .5);--d: 216 200 156;}' });
  assert.deepEqual(r, { status: 0, gold: [] });
});
test('familyGold_still_fails_metallic', () => {
  const r = family({ 'a.css': ':root{--accent:#EBE2C2;--m:#D4AF37;}' });
  assert.deepEqual(r, { status: 1, gold: [['a.css', '#D4AF37']] });
});
test('familyGold_only_in_listed_files', () => {
  const r = family({ 'a.css': ':root{--x:#EBE2C2;}', 'b.css': ':root{--x:#EBE2C2;}' });
  assert.deepEqual(r, { status: 1, gold: [['b.css', '#EBE2C2']] });
});
test('familyGold_named_gold_still_fails', () => {
  const r = family({ 'a.css': '.x{background:#EBE2C2;color: gold}' });
  assert.deepEqual(r, { status: 1, gold: [['a.css', 'gold']] });
});
test('familyGold_svg', () => {
  const r = family({ 'a.svg': '<svg xmlns="http://www.w3.org/2000/svg"><path fill="#6D5D2C"/></svg>' });
  assert.deepEqual(r, { status: 0, gold: [] });
});
// The list is pinned twice: every value passes in a listed file, and the list is exactly these (several of the sand-craft tones
// fall outside the gold bands, so only the second check notices if one is dropped or another is added).
test('familyGold_list_is_pinned', () => {
  const golds = ['#ebe2c2', '#6d5d2c', '#e7d8a6', '#d8c89c', '#4a4430', '#7d7352', '#b0a57c', '#fbf7e8'];
  const css = golds.map((g, i) => `--c${i}:${g};`).join('');
  const r = family({ 'a.css': `:root{${css}--k: Color(0xFFEBE2C2);}` });
  assert.deepEqual(r, { status: 0, gold: [] });
  const list = fs.readFileSync(LINT, 'utf8').match(/export const FAMILY_GOLD = \[([^\]]*)\]/)[1];
  assert.deepEqual(list.match(/#\w+/g), golds);
});
