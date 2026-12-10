/* sand-pricing: the services pricing layout (270px cards, 36/28 padding, 20px radius, 2px border) in gold sand.
   page.json: sand-page fields plus plans[{id?,meta,title,price,per,body,lead?,items[],badge?,featured?,cta,href}] (plansTitle, plansLead). */
import { shell, contentSections } from '../shell.js';
export function render(root, page) { return shell(root, page, contentSections(page)); }
