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
