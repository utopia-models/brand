// Builds the future Eagle palettes from Radix Colors v3 (https://www.radix-ui.com/colors), light and dark, with WCAG 2.2 checks.
import { createRequire } from 'node:module'; import fs from 'node:fs';
const R = createRequire(import.meta.url)(process.argv[2]);
const out = process.argv[3];
const WHITE = '#' + R.whiteA.whiteA12.match(/\d+/g).slice(0, 3).map((n) => (+n).toString(16).padStart(2, '0')).join(''); // pure white, from Radix whiteA12 without its alpha
const scale = (n, dark) => { const o = R[n + (dark ? 'Dark' : '')]; return Array.from({ length: 12 }, (_, i) => o[n + (i + 1)]); };
const lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; };
const P = [
 { id: 'iris', name: 'Iris', neutral: 'slate', accent: 'iris', success: 'jade', why: 'Blue-violet: where Linear indigo, Stripe blurple and Vercel\'s AI surfaces converge; reads "intelligent", strongest on dark, P3-ready.', risk: 'The most common AI-product hue in 2026; less distinctive.' },
 { id: 'cyan', name: 'Clear sky', neutral: 'slate', accent: 'cyan', success: 'grass', why: 'Cyan: the colour of clear vision and of an eye; few AI brands own it (Arc and Raycast use it only in gradients). Bright on dark, ownable.', risk: 'Needs dark text on the button (white fails on cyan 9).' },
 { id: 'jade', name: 'Jade', neutral: 'sage', accent: 'jade', success: 'grass', why: 'Green-teal: growth, money landed, "go" (Robinhood, Spotify, Supabase live here). Ties Eagle Eye to finding paying leads.', risk: 'Success and accent sit close; status uses grass to keep them apart.' },
 { id: 'pearl', name: 'Pearl', neutral: 'sand', accent: 'violet', success: 'jade', why: 'Warm sand-grey neutrals plus violet and a pearl iridescent gradient (blue, lilac) for icons only: the Utopia sand-and-light motif carried into product UI without any flat gold.', risk: 'FLAG: sand tie-in. Sand neutrals are warm greys (saturation under 10%), never yellow; the iridescent gradient is for marks and hero light only, never a component fill.' },
];
const res = P.map((p) => {
  const modes = {};
  for (const dark of [false, true]) {
    const N = scale(p.neutral, dark), A = scale(p.accent, dark), S = scale(p.success, dark), W = scale('orange', dark), E = scale('red', dark);
    const inkBest = [WHITE, scale(p.neutral, false)[11], scale(p.neutral, true)[0] ].sort((a, b) => cr(b, A[8]) - cr(a, A[8]))[0];
    const t = { bg: N[0], surface: N[1], 'surface-2': N[2], border: N[5], 'border-strong': N[8], text: N[11], muted: N[10], accent: A[8], 'accent-hover': A[9], 'accent-ink': inkBest, 'accent-text': A[10], 'accent-subtle': A[2], 'badge-text': dark ? A[10] : A[11], success: S[10], warning: dark ? W[10] : W[11], error: E[10] };
    const pairs = [['text', 'bg', 4.5], ['text', 'surface', 4.5], ['muted', 'bg', 4.5], ['muted', 'surface', 4.5], ['accent-ink', 'accent', 4.5], ['accent-text', 'bg', 4.5], ['badge-text', 'accent-subtle', 4.5], ['success', 'bg', 4.5], ['warning', 'bg', 4.5], ['error', 'bg', 4.5], ['border-strong', 'bg', 3]];
    modes[dark ? 'dark' : 'light'] = { t, neutral: N, accent: A, checks: pairs.map(([a, b, m]) => ({ fg: a, bg: b, ratio: cr(t[a], t[b]), min: m, pass: cr(t[a], t[b]) >= m })) };
  }
  return { ...p, source: `Radix Colors ${p.neutral} + ${p.accent}`, link: 'https://www.radix-ui.com/colors', modes };
});
fs.writeFileSync(out, JSON.stringify(res, null, 1));
for (const p of res) for (const m of ['light', 'dark']) console.log(p.id, m, p.modes[m].checks.filter((c) => !c.pass).map((c) => `${c.fg}/${c.bg} ${c.ratio}`).join(', ') || 'all pass');
