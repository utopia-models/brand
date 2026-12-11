/* Shared page shell for the content templates: sand backdrop (content intensity), header with the mark and links, hero, sections, footer. */
import { h, sandBackdrop, sandButton, sandCard, sandTable, sandMark, injectStyles } from '@utopia-models/ui';

export function shell(root, page, sections = [], opts = {}) {
  injectStyles();
  root.classList.add('uto-root');
  document.title = page.title || 'Utopia Models';
  const backdrop = sandBackdrop({ host: root, intensity: page.intensity ?? 0.4 });
  const links = h('nav', { class: 'uto-links', 'aria-label': 'Utopia Models' }, (page.nav || []).map((l) => h('a', { href: l.href, 'aria-current': l.current ? 'page' : null }, l.label)));
  const header = h('header', { class: 'uto-header' }, h('a', { class: 'uto-brand', href: page.home || 'https://utopiamodels.ai' }, sandMark(), page.brand || 'Utopia Models'), links);
  const hero = page.hero && h('section', { class: `uto-hero${opts.center ? ' center' : ''}` },
    page.hero.eyebrow && h('div', { class: 'uto-eyebrow' }, page.hero.eyebrow),
    h('h1', {}, ...(page.hero.title || '').split(/\*(.+?)\*/).map((t, i) => (i % 2 ? h('em', {}, t) : t))),
    page.hero.lead && h('p', {}, page.hero.lead),
    page.hero.actions && h('div', { class: 'uto-actions' }, page.hero.actions.map(sandButton)));
  const main = h('main', { class: 'uto-main' }, hero, ...sections);
  const footer = h('footer', { class: 'uto-footer' }, h('span', {}, page.footer || 'Utopia Models, Inc.'), h('span', {}, 'Gold sand, magic particles.'));
  root.append(h('div', { class: `uto-page${opts.cls ? ` ${opts.cls}` : ''}` }, header, main, footer));
  return { destroy() { backdrop.destroy(); root.replaceChildren(); } };
}
export const section = (title, lead, ...kids) => h('section', { class: 'uto-section' }, title && h('h2', {}, title), lead && h('p', {}, lead), h('div', { class: 'uto-grid' }, kids));
/** A section with a class on the section and on its grid: 'plans' (equal price columns), 'two' (two columns), 'steps' (numbered row). */
const sectionAs = (cls, grid, title, lead, kids) => h('section', { class: `uto-section ${cls}` }, title && h('h2', {}, title), lead && h('p', {}, lead), h('div', { class: `uto-grid ${grid}` }, kids));

/** The sections every content page can carry. page.plans (price cards, titled plansTitle/plansLead), then page.sections[]:
    { title, lead, cards[] | table{head,rows} | image{src,alt,width,height} | command }, then page.cta{title,lead,actions[]|label+href} and page.legal. */
export function contentSections(page) {
  const out = [];
  if (page.plans) out.push(sectionAs('plans', `plans n${page.plans.length}`, page.plansTitle, page.plansLead, page.plans.map(sandCard)));
  for (const s of page.sections || []) {
    if (s.table) out.push(h('section', { class: 'uto-section' }, s.title && h('h2', {}, s.title), s.lead && h('p', {}, s.lead), sandTable(s.table)));
    else if (s.image) out.push(h('section', { class: 'uto-section' }, s.title && h('h2', {}, s.title), s.lead && h('p', {}, s.lead),
      h('figure', { class: 'uto-shot' }, h('img', { src: s.image.src, alt: s.image.alt, width: s.image.width, height: s.image.height, loading: 'eager' }))));
    else if (s.command) out.push(h('section', { class: 'uto-section' }, s.title && h('h2', {}, s.title), s.lead && h('p', {}, s.lead), h('pre', { class: 'uto-cmd' }, h('code', {}, s.command))));
    else {
      const cards = s.cards || [], steps = !s.wide && cards.length > 1 && cards.every((c) => c.meta && !c.price && !c.href);
      out.push(sectionAs(s.wide ? 'qa' : steps ? 'steps' : '', s.wide ? 'two' : steps ? `steps n${cards.length}` : '', s.title, s.lead,
        cards.map((c, i) => sandCard({ wide: !!s.wide, ...c, step: steps ? String(i + 1).padStart(2, '0') : null }))));
    }
  }
  if (page.cta) out.push(h('section', { class: 'uto-cta' }, h('h2', {}, page.cta.title), page.cta.lead && h('p', {}, page.cta.lead),
    h('div', { class: 'uto-actions', style: 'justify-content:center' }, (page.cta.actions || [{ label: page.cta.label, href: page.cta.href, variant: 'solid' }]).map(sandButton))));
  if (page.legal) out.push(h('p', { class: 'uto-legal' }, page.legal));
  return out;
}
