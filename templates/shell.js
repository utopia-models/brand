/* Shared page shell for the content templates: sand backdrop (content intensity), header with the mark and links, hero, sections, footer. */
import { h, sandBackdrop, sandButton, sandCard, sandTable, sandMark, injectStyles } from '@utopia-models/ui';

/* Header (UTO-15235): every page of every subsite gets the same Products menu, Pricing link and Book a call button after its own nav links.
   Opt out with page.header === false. An own nav item may carry children[] (a dropdown, native <details>, no script). */
export const PRODUCTS_MENU = [
  { label: 'Eagle Eye', href: 'https://eagle-eye.utopiamodels.ai', note: 'Leads and Accounts' },
  { label: 'Eagle Live', href: 'https://eagle-live.utopiamodels.ai', note: 'Call copilot' },
  { label: 'Resource Kit', href: 'https://kit.utopiamodels.ai', note: 'Who we copy' },
];
export const BOOK_A_CALL = 'https://utopiamodels.ai/call?c=services';
function menu(label, children) {
  return h('details', { class: 'uto-menu' }, h('summary', {}, label),
    h('div', { class: 'uto-menu-list' }, children.map((c) => h('a', { href: c.href }, h('span', {}, c.label), c.note && h('small', {}, c.note)))));
}
function headerLinks(page) {
  const own = (page.nav || []).map((l) => (l.children ? menu(l.label, l.children) : h('a', { href: l.href, 'aria-current': l.current ? 'page' : null }, l.label)));
  if (page.header === false) return own;
  const has = (t) => (page.nav || []).some((l) => l.label === t);
  return [...own, ...(has('Products') ? [] : [menu('Products', PRODUCTS_MENU)]),
    ...(has('Pricing') ? [] : [h('a', { href: 'https://eagle-eye.utopiamodels.ai/pricing/' }, 'Pricing')]),
    h('a', { class: 'uto-button solid uto-book', href: BOOK_A_CALL }, 'Book a call')];
}

export function shell(root, page, sections = []) {
  injectStyles();
  root.classList.add('uto-root');
  document.title = page.title || 'Utopia Models';
  // page.art { src } (fleet#19180): a product page on ivory. The sand is light on black: over ivory it drew a grey cloud and the Akhet pyramids,
  // so such a page runs no sand and shows the product's own mark instead, large, still and decorative.
  const backdrop = page.art ? { destroy() {} } : sandBackdrop({ host: root, intensity: page.intensity ?? 0.28 });
  const art = page.art && h('img', { class: 'uto-art', src: page.art.src, alt: '', 'aria-hidden': 'true' });
  const links = h('nav', { class: 'uto-links', 'aria-label': 'Utopia Models' }, headerLinks(page));
  // page.logo { src, alt } (fleet#19105): a product lockup image that already holds the name, so it replaces the Akhet mark and the text
  const mark = page.logo ? [h('img', { class: 'uto-logo', src: page.logo.src, alt: page.logo.alt || page.brand || 'Utopia Models', height: 32 })] : [sandMark(), page.brand || 'Utopia Models'];
  const header = h('header', { class: 'uto-header' }, h('a', { class: 'uto-brand', href: page.home || 'https://utopiamodels.ai' }, ...mark), links);
  const hero = page.hero && h('section', { class: 'uto-hero' }, art,
    h('h1', {}, ...(page.hero.title || '').split(/\*(.+?)\*/).map((t, i) => (i % 2 ? h('em', {}, t) : t))),
    page.hero.lead && h('p', {}, page.hero.lead),
    page.hero.actions && h('div', { class: 'uto-actions' }, page.hero.actions.map(sandButton)));
  const main = h('main', { class: 'uto-main' }, hero, ...sections);
  const footer = h('footer', { class: 'uto-footer' }, h('span', {}, page.footer || 'Utopia Models, Inc.'), page.art ? null : h('span', {}, 'Sand, magic particles.'));
  root.append(h('div', { class: page.art ? 'uto-page has-art' : 'uto-page' }, header, main, footer));
  return { destroy() { backdrop.destroy(); root.replaceChildren(); } };
}
export const section = (title, lead, ...kids) => h('section', { class: 'uto-section' }, title && h('h2', {}, title), lead && h('p', {}, lead), h('div', { class: 'uto-grid' }, kids));

/** The sections every content page can carry. page.plans (price cards, titled plansTitle/plansLead), then page.sections[]:
    { title, lead, cards[] | table{head,rows} | image{src,alt,width,height} | command }, then page.cta{title,lead,actions[]|label+href} and page.legal. */
export function contentSections(page) {
  const out = [];
  if (page.plans) out.push(section(page.plansTitle, page.plansLead, ...page.plans.map(sandCard)));
  for (const s of page.sections || []) {
    if (s.table) out.push(h('section', { class: 'uto-section' }, s.title && h('h2', {}, s.title), s.lead && h('p', {}, s.lead), sandTable(s.table)));
    else if (s.image) out.push(h('section', { class: 'uto-section' }, s.title && h('h2', {}, s.title), s.lead && h('p', {}, s.lead),
      h('figure', { class: 'uto-shot' }, h('img', { src: s.image.src, alt: s.image.alt, width: s.image.width, height: s.image.height, loading: 'eager' }))));
    else if (s.command) out.push(h('section', { class: 'uto-section' }, s.title && h('h2', {}, s.title), s.lead && h('p', {}, s.lead), h('pre', { class: 'uto-cmd' }, h('code', {}, s.command))));
    else out.push(section(s.title, s.lead, ...(s.cards || []).map((c) => sandCard({ wide: !!s.wide, ...c }))));
  }
  if (page.cta) out.push(h('section', { class: 'uto-cta' }, h('h2', {}, page.cta.title), page.cta.lead && h('p', {}, page.cta.lead),
    h('div', { class: 'uto-actions', style: 'justify-content:center' }, (page.cta.actions || [{ label: page.cta.label, href: page.cta.href, variant: 'solid' }]).map(sandButton))));
  if (page.legal) out.push(h('p', { class: 'uto-legal' }, page.legal));
  return out;
}
