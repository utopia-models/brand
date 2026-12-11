/* sand-pricing: the services offer page in gold sand. Centred hero, the plans as equal columns across the page (the featured
   one raised), a numbered steps row, tables, two-column questions, final CTA. UTO-12936 (ask 9002: redesign of the services page).
   page.json: sand-page fields plus plans[{id?,meta,title,price,per,body,lead?,items[],badge?,featured?,cta,href}] (plansTitle, plansLead). */
import { shell, contentSections } from '../shell.js';
export function render(root, page) { return shell(root, page, contentSections(page), { center: true, cls: 'pricing' }); }
