/* Shared page shell for the content templates: sand backdrop (content intensity), header with the mark and links, hero, sections, footer. */
import { h, sandBackdrop, sandButton, sandMark, injectStyles } from '@utopia-models/ui';

export function shell(root, page, sections = []) {
  injectStyles();
  root.classList.add('uto-root');
  document.title = page.title || 'Utopia Models';
  const backdrop = sandBackdrop({ host: root, intensity: page.intensity ?? 0.4 });
  const links = h('nav', { class: 'uto-links', 'aria-label': 'Utopia Models' }, (page.nav || []).map((l) => h('a', { href: l.href, 'aria-current': l.current ? 'page' : null }, l.label)));
  const header = h('header', { class: 'uto-header' }, h('a', { class: 'uto-brand', href: page.home || 'https://utopiamodels.ai' }, sandMark(), page.brand || 'Utopia Models'), links);
  const hero = page.hero && h('section', { class: 'uto-hero' },
    h('h1', {}, ...(page.hero.title || '').split(/\*(.+?)\*/).map((t, i) => (i % 2 ? h('em', {}, t) : t))),
    page.hero.lead && h('p', {}, page.hero.lead),
    page.hero.actions && h('div', { class: 'uto-actions' }, page.hero.actions.map(sandButton)));
  const main = h('main', { class: 'uto-main' }, hero, ...sections);
  const footer = h('footer', { class: 'uto-footer' }, h('span', {}, page.footer || 'Utopia Models, Inc.'), h('span', {}, 'Gold sand, magic particles.'));
  root.append(h('div', { class: 'uto-page' }, header, main, footer));
  return { destroy() { backdrop.destroy(); root.replaceChildren(); } };
}
export const section = (title, lead, ...kids) => h('section', { class: 'uto-section' }, title && h('h2', {}, title), lead && h('p', {}, lead), h('div', { class: 'uto-grid' }, kids));
