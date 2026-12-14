#!/usr/bin/env node
// archive-guard: pages/eagle-ui/archive/ is append-only (Tyler 12-14: "I want everything saved because I may change things up later").
// Fails when a change against the base ref modifies, renames or deletes any existing file under the archive, except rounds.json, which
// may only gain entries (no existing entry may change or disappear; "current" may change).
// usage: node scripts/archive-guard.mjs [base-ref]   (default origin/main; CI passes the PR base)
import { execFileSync } from 'node:child_process';
const base = process.argv[2] || 'origin/main', DIR = 'pages/eagle-ui/archive/', IDX = DIR + 'rounds.json';
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' });
const mergeBase = git('merge-base', base, 'HEAD').trim();
const bad = git('diff', '--name-status', '-M', mergeBase, 'HEAD', '--', DIR).split('\n').filter(Boolean).map((l) => l.split('\t'))
  .filter(([st, file]) => !(st === 'A') && !(st === 'M' && file === IDX));
if (bad.length) { for (const b of bad) console.log(`::error file=${b[b.length - 1]}::archive-guard: ${b[0]} of an existing archive file (the archive is append-only; add a new round id instead)`); process.exit(1); }
let before = null; try { before = JSON.parse(git('show', `${mergeBase}:${IDX}`)); } catch { /* no index yet */ }
if (before) { const after = JSON.parse(git('show', `HEAD:${IDX}`)), byId = Object.fromEntries(after.rounds.map((r) => [r.id, r]));
  for (const r of before.rounds) { const a = byId[r.id]; const strip = (x) => { const { verdict, ...rest } = x; return JSON.stringify(rest); };
    if (!a || strip(a) !== strip(r) || (r.verdict && a.verdict !== r.verdict)) { console.log(`::error file=${IDX}::archive-guard: round ${r.id} changed or was removed`); process.exit(1); } } }
console.log('archive-guard: archive is append-only, ok');
