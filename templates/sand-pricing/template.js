/* sand-pricing: the services pricing layout (270px cards, 36/28 padding, 20px radius, 2px border) in gold sand.
   page.json: sand-page fields plus plans[{meta,title,price,per,body,items[],cta,href}]. */
import { sandCard } from '@utopia-models/ui';
import { shell, section } from '../shell.js';
export function render(root, page) {
  return shell(root, page, [section(page.plansTitle, page.plansLead, ...(page.plans || []).map(sandCard)), ...(page.sections || []).map((s) => section(s.title, s.lead, ...(s.cards || []).map(sandCard)))]);
}
