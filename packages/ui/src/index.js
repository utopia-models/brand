/* @utopia-models/ui: sand nav, button, card and the page shell. Vanilla DOM so a plain HTML page and a framework app use the same parts.
   Words keep real text nodes (screen readers and search read them); the sand is the accent. */
import css from './ui.css?inline';
import { mountSandWorld } from '@utopia-models/sand-engine';

let injected = false;
/** Inject the UI stylesheet once (tokens.css supplies the variables and the Geist fonts). */
export function injectStyles() {
  if (injected || typeof document === 'undefined') return;
  injected = true;
  const s = document.createElement('style'); s.setAttribute('data-utopia-ui', ''); s.textContent = css; document.head.appendChild(s);
}
const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (v == null || v === false) continue; if (k === 'class') el.className = v; else el.setAttribute(k, v === true ? '' : v); }
  for (const k of kids.flat()) if (k != null) el.append(k.nodeType ? k : document.createTextNode(String(k)));
  return el;
};
export { h };

/** SandButton: variant solid | outline | linen. Renders <a> when href is given, else <button>. */
export function sandButton({ label, href, variant = 'solid' }) {
  injectStyles();
  return href ? h('a', { class: `uto-button ${variant}`, href }, label) : h('button', { class: `uto-button ${variant}`, type: 'button' }, label);
}

/** SandCard: a Geist card (glass over the sand, gray-alpha-400 hairline edge). Pass href to make the whole card a link.
    props: meta (small label), title, body, price + per (pricing), items (bullet list), wide. */
export function sandCard({ meta, title, body, price, per, items, href, wide = false, cta, featured = false, badge, id, lead, label }) {
  injectStyles();
  const el = h(href && !cta ? 'a' : 'div', { class: `uto-card${wide ? ' wide' : ''}${featured ? ' featured' : ''}`, href: cta ? null : href, 'data-offer': id, 'aria-label': label },
    badge && h('span', { class: 'badge' }, badge),
    meta && h('div', { class: 'meta' }, meta),
    title && h('h3', {}, title),
    price && h('div', { class: 'price' }, price, per && h('small', {}, ` ${per}`)),
    body && h('p', {}, body),
    lead && h('p', { class: 'lead' }, lead),
    items && h('ul', {}, items.map((i) => h('li', {}, i))),
    cta && h('div', { class: 'grow' }), cta && sandButton({ label: cta, href: href || '#', variant: featured ? 'solid' : 'outline' }));
  return el;
}

/** SandTable: a compare table. head: [string], rows: [[row label, ...cells]]. A cell of an em dash is dimmed. */
export function sandTable({ head, rows }) {
  injectStyles();
  return h('div', { class: 'uto-tablewrap' }, h('table', { class: 'uto-table' },
    h('thead', {}, h('tr', {}, head.map((t, i) => h('th', { scope: 'col', class: i ? null : 'dim' }, t)))),
    h('tbody', {}, rows.map(([row, ...cells]) => h('tr', {}, h('th', { scope: 'row' }, row), cells.map((c) => h('td', { class: c === '—' ? 'dim' : null }, c)))))));
}

/** SandSnippet: the copy-paste code block, copied from Hugging Face doc-builder (kit/src/lib/CodeBlock.svelte + CopyButton.svelte +
    IconCopy.svelte, Apache-2.0, https://github.com/huggingface/doc-builder): a <pre> with a copy icon button top right that turns into
    "Copied" for a moment. Unlike the docs, the button is always visible (no hover on a phone) and is a 44 px tap target; a header row
    carries the label (e.g. "Prompt", "bash") as on the Hub's "Use this model" snippets.
    props: code (the exact text copied), label, lang, wrap (default true), onCopy(code) for analytics. Returns the element. */
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* old browser or no permission: textarea fallback, as HF does */ }
  const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
  document.body.appendChild(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; } t.remove(); return ok;
}
export const COPY_ICON = '<svg aria-hidden="true" focusable="false" width="1em" height="1em" viewBox="0 0 32 32" fill="currentColor"><path d="M28,10V28H10V10H28m0-2H10a2,2,0,0,0-2,2V28a2,2,0,0,0,2,2H28a2,2,0,0,0,2-2V10a2,2,0,0,0-2-2Z"/><path d="M4,18H2V4A2,2,0,0,1,4,2H18V4H4Z"/></svg>';
export const CHECK_ICON = '<svg aria-hidden="true" focusable="false" width="1em" height="1em" viewBox="0 0 32 32" fill="currentColor"><path d="M13 24l-9-9 1.4-1.4L13 21.2 26.6 7.6 28 9z"/></svg>';
export function sandSnippet({ code, label, lang, wrap = true, onCopy, copyLabel = 'Copy' }) {
  injectStyles();
  const icon = h('span', { class: 'uto-snippet-icon' }); icon.innerHTML = COPY_ICON;
  const word = h('span', { class: 'uto-snippet-word' }, copyLabel);
  const btn = h('button', { class: 'uto-snippet-copy', type: 'button', title: 'Copy to clipboard', 'aria-label': `${copyLabel}${label ? ` ${label}` : ''} to clipboard` }, icon, word);
  const live = h('span', { class: 'uto-sr', role: 'status', 'aria-live': 'polite' });
  let timer;
  btn.addEventListener('click', async () => {
    const ok = await copyText(code);
    onCopy?.(code, ok);
    btn.classList.toggle('done', ok); icon.innerHTML = ok ? CHECK_ICON : COPY_ICON; word.textContent = ok ? 'Copied' : 'Select and copy';
    live.textContent = ok ? 'Copied to clipboard' : 'Copy failed: select the text and copy it';
    clearTimeout(timer); timer = setTimeout(() => { btn.classList.remove('done'); icon.innerHTML = COPY_ICON; word.textContent = copyLabel; live.textContent = ''; }, 2000);
  });
  return h('figure', { class: `uto-snippet${wrap ? ' wrap' : ''}` },
    h('figcaption', { class: 'uto-snippet-head' }, h('span', { class: 'uto-snippet-label' }, label || lang || 'Code'), btn, live),
    h('pre', { class: `uto-cmd${lang ? ` language-${lang}` : ''}` }, h('code', {}, code)));
}

/** SandNav: the nav as words written in sand that ARE real links. words: [{id, label?, href}] (id is the drawn word).
    headline (optional): one line written in sand above the words (not a link); a visually hidden <h1> carries it as text.
    Mounts the full sand world (canvas + particle words) into `host`. Returns {el, canvas, world, destroy}. */
export function sandNav({ words, host = document.body, intensity = 0.7, label = 'Utopia Models', headline }) {
  injectStyles();
  const canvas = h('canvas', { class: 'uto-world', role: 'img', tabindex: '-1', 'aria-label': 'Sand shifts between a builder\'s cord, pyramids, the sun and the Utopia Models mark. A light follows your finger and writes the way in.' });
  const h1 = headline ? h('h1', { class: 'uto-sr' }, headline) : null;
  const nav = h('nav', { class: 'uto-nav', 'aria-label': label }, words.map((w) => h('a', { id: `uto-w-${w.id}`, href: w.href, 'aria-label': w.label || w.id }, w.label || w.id)));
  host.append(...[h1, canvas, nav].filter(Boolean));
  const sand = words.map((w) => ({ id: w.id, label: w.label || w.id, el: nav.querySelector(`#uto-w-${w.id}`) }));
  if (headline) sand.unshift({ id: 'headline', label: headline, kind: 'head' });
  const world = mountSandWorld({ canvas, words: sand, intensity });
  return { el: nav, h1, canvas, world, destroy() { world.destroy(); [h1, canvas, nav].forEach((e) => e?.remove()); } };
}

/** SandLabsWorld: the Labs page as one sand world: the title and every product written in sand (each a real link, its one-line
    description fading in under it) and the site nav words. words: { title, products: [{id, label?, href, d}], nav: [{id, href, current?}] }. */
export function sandLabsWorld({ title = 'Labs', products, nav, host = document.body, intensity = 0.7, label = 'Utopia Models' }) {
  injectStyles();
  const canvas = h('canvas', { class: 'uto-world', role: 'img', tabindex: '-1', 'aria-label': `${title}, written in sand: ${products.map((p) => p.label || p.id).join(', ')}. A light follows your finger and writes the way.` });
  const pNav = h('nav', { class: 'uto-nav', 'aria-label': `${title} products` }, products.map((p) => h('a', { id: `uto-p-${p.id}`, href: p.href, 'aria-label': p.label || p.id }, p.label || p.id)));
  const descs = products.map((p) => h('p', { class: 'uto-dsc', id: `uto-d-${p.id}` }, p.d));
  const sNav = h('nav', { class: 'uto-nav', 'aria-label': label }, nav.map((w) => h('a', { id: `uto-w-${w.id}`, href: w.href, 'aria-label': w.label || w.id, 'aria-current': w.current ? 'page' : null }, w.label || w.id)));
  host.append(canvas, h('h1', { class: 'uto-sr' }, title), pNav, ...descs, sNav);
  const words = [{ id: title, label: title, kind: 'title' },
    ...products.map((p) => ({ id: p.label || p.id, label: p.label || p.id, kind: 'prod', el: pNav.querySelector(`#uto-p-${p.id}`), d: host.querySelector(`#uto-d-${p.id}`) })),
    ...nav.map((w) => ({ id: w.id, label: w.label || w.id, kind: 'nav', el: sNav.querySelector(`#uto-w-${w.id}`) }))];
  const world = mountSandWorld({ canvas, words, intensity, layout: 'labs' });
  return { canvas, world, destroy() { world.destroy(); [canvas, pNav, sNav, ...descs].forEach((e) => e.remove()); } };
}

/** SandBackdrop: the sand world behind a content page at the content intensity (token sand.intensity.content, 0.28: subtle). No words. */
export function sandBackdrop({ host = document.body, intensity = 0.28 } = {}) {
  injectStyles();
  const canvas = h('canvas', { class: 'uto-world behind', 'aria-hidden': 'true' });
  host.prepend(canvas);
  const world = mountSandWorld({ canvas, words: [], intensity });
  // sand-layering-v2: the sand belongs to the hero; it fades to nothing over the first half screen of scroll, so the sections
  // and cards below never scroll over a live sand canvas (UTO-15342)
  const fade = () => { const f = Math.max(0, 1 - scrollY / (innerHeight * 0.5)); canvas.style.setProperty('--uto-sand-fade', f.toFixed(3)); canvas.style.visibility = f ? '' : 'hidden'; };
  addEventListener('scroll', fade, { passive: true }); addEventListener('resize', fade); fade();
  return { canvas, world, destroy() { removeEventListener('scroll', fade); removeEventListener('resize', fade); world.destroy(); canvas.remove(); } };
}

/** The Akhet mark as inline SVG (two pyramids and the sun), for headers. */
export function sandMark() {
  const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg');
  s.setAttribute('viewBox', '0 160 400 150'); s.setAttribute('aria-hidden', 'true');
  // Geist: the mark is drawn in the text colour (currentColor, gray-1000), like Vercel's own triangle; no flat gold
  s.innerHTML = '<g fill="none" stroke="currentColor" stroke-width="10" stroke-linejoin="round"><path d="M22 300 L111 174 L200 300 Z"/><path d="M200 300 L289 174 L378 300 Z"/></g><circle cx="200" cy="236" r="44" fill="currentColor"/>';
  return s;
}
