/* sand-labs: the Labs page: one LabCard per product, each linking to its own site.
   page.json: sand-page fields plus products[{meta,title,body,href}]. */
import { sandCard } from '@utopia-models/ui';
import { shell, section } from '../shell.js';
export function render(root, page) {
  return shell(root, page, [section(page.productsTitle || 'Labs', page.productsLead, ...(page.products || []).map((p) => sandCard({ ...p, cta: p.cta || 'Open' })))]);
}
