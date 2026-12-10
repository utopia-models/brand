/* sand-pricing: the services pricing layout (270px cards, 36/28 padding, 20px radius, 2px border) in gold sand.
   page.json: sand-page fields plus plans[{id?,meta,title,price,per,body,lead?,items[],badge?,featured?,cta,href}],
   sections[{title,lead,cards[] | table:{head,rows}}], cta:{title,lead,label,href}, legal. */
import { sandCard, sandTable, sandButton, h } from '@utopia-models/ui';
import { shell, section } from '../shell.js';
export function render(root, page) {
  const sections = [section(page.plansTitle, page.plansLead, ...(page.plans || []).map(sandCard)),
    ...(page.sections || []).map((s) => s.table
      ? h('section', { class: 'uto-section' }, s.title && h('h2', {}, s.title), s.lead && h('p', {}, s.lead), sandTable(s.table))
      : section(s.title, s.lead, ...(s.cards || []).map((c) => sandCard({ wide: !!s.wide, ...c }))))];
  if (page.cta) sections.push(h('section', { class: 'uto-cta' }, h('h2', {}, page.cta.title), page.cta.lead && h('p', {}, page.cta.lead), sandButton({ label: page.cta.label, href: page.cta.href, variant: 'solid' })));
  if (page.legal) sections.push(h('p', { class: 'uto-legal' }, page.legal));
  return shell(root, page, sections);
}
