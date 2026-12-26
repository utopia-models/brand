// DESIGN.md is what every family repo points agents at (fleet#18945). Run: node --test scripts/design-md.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { eagle, roles, MODES } from '../packages/tokens/eagle.mjs';

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const IDS = ['ui-reel-creative-reference-library', 'ui-reel-reference-bookmarks-ads-film', 'ui-reel-visual-fluency', 'ui-reel-crew-roster-hud',
  'ui-reel-agents-with-taste', 'ui-reel-one-accent-colour-system', 'ui-reel-two-tone-slate-system', 'ui-reel-named-aesthetics', 'visuals-arena'];

test('design_md_complete', () => {
  const md = read('DESIGN.md');
  for (const hex of ['#EBE2C2', '#6D5D2C', '#FAF7F0', '#0E0E10']) assert.ok(md.includes(hex), hex);
  for (const id of IDS) assert.match(md, new RegExp(`\\[\`${id}\`\\]\\(https://github\\.com/utopia-models/resource-kit/[^)\\s]+\\)`), id);
  assert.doesNotMatch(md, /instagram\.com|cdninstagram|fbcdn/i);
  assert.doesNotMatch(md, /!\[|<img|<video/i); // no picture at all, so none from a reel
  assert.match(read('README.md').split('\n').find((l) => l && !l.startsWith('#')), /\]\(DESIGN\.md\)/);
});

// the front matter is what an agent copies, so it must not drift from the token source (R20)
test('design_md_colours_match_tokens', () => {
  const front = read('DESIGN.md').split(/^---$/m)[1];
  const group = (name) => Object.fromEntries([...front.match(new RegExp(`^  ${name}:\\n((?:    .*\\n)+)`, 'm'))[1].matchAll(/^    ([\w-]+): "(#\w+)"/gm)].map((m) => [m[1], m[2].toUpperCase()]));
  for (const mode of MODES) for (const [k, v] of Object.entries(group(mode))) assert.equal(v, roles(mode)[k].toUpperCase(), `${mode}.${k}`);
  for (const [k, v] of Object.entries(group('family'))) assert.equal(v, eagle.family[k].toUpperCase(), k);
  assert.equal(Object.keys(group('family')).length, Object.keys(eagle.family).length);
});
