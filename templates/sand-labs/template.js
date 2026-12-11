/* sand-labs: the Labs page. UTO-12936 (ask 9002: "I don't like the labs page"): every product readable at once.
   The sand world runs behind (backdrop at page.intensity, default 0.7), the site header carries the nav, a hero names Labs,
   and each product is one numbered card (title, one line, where it lives) that links to its own site; then a CTA to services.
   page.json: { title, nav[{label,href,current?}], worldTitle?, hero?{eyebrow,title,lead}, products[{id?, title, d|body, href}], intensity?, cta? }.
   page.world is accepted and gets the same layout (the sand-words world wrote product names in particles, which read poorly). */
import { h, sandCard, injectStyles } from '@utopia-models/ui';
import { shell } from '../shell.js';
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const where = (href) => { try { const u = new URL(href); return (u.host + u.pathname).replace(/\/$/, ''); } catch { return href; } };
export function render(root, page) {
  injectStyles();
  // a world-mode host page locks scrolling (html,body{overflow:hidden;height:100%}); this layout scrolls
  document.documentElement.style.overflow = 'auto'; document.documentElement.style.height = 'auto';
  root.style.cssText = 'overflow:auto;height:auto';
  const products = page.products || [];
  const nav = (page.nav || []).map((l) => ({ ...l, label: cap(l.label) }));
  const services = nav.find((l) => /services/i.test(l.label));
  const hero = page.hero || { eyebrow: `Utopia Models ${page.worldTitle || 'Labs'}`, title: 'Things we build in the *open*',
    lead: 'Each product is its own site and its own repo.' };
  const grid = h('section', { class: 'uto-section labs' }, page.productsTitle && h('h2', {}, page.productsTitle),
    h('div', { class: `uto-grid labs n${products.length}` }, products.map((p, i) => sandCard({
      id: p.id, step: String(i + 1).padStart(2, '0'), title: p.title, body: p.d || p.body, host: where(p.href), href: p.href,
      label: `${p.title}: ${p.d || p.body || ''}` }))));
  const cta = page.cta !== false && services && h('section', { class: 'uto-cta' },
    h('h2', {}, (page.cta && page.cta.title) || 'Want it running your work?'),
    h('p', {}, (page.cta && page.cta.lead) || 'Utopia Models installs these for you, at fixed prices.'),
    h('div', { class: 'uto-actions', style: 'justify-content:center' }, h('a', { class: 'uto-button solid', href: services.href }, (page.cta && page.cta.label) || 'See services')));
  return shell(root, { ...page, nav, hero, intensity: page.intensity ?? 0.7 }, [grid, cta].filter(Boolean), { center: true, cls: 'labs' });
}
