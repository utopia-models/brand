/* sand-labs: the Labs page. Two looks, one data shape.
   page.world = true: the Labs sand world (title and each product written in sand, a real link each, its description fading in; the nav words below).
   Otherwise: one LabCard per product, each linking to its own site.
   page.json: sand-page fields plus products[{id?, meta, title, body, d?, href}]. */
import { sandCard, sandLabsWorld, injectStyles } from '@utopia-models/ui';
import { shell, section } from '../shell.js';
export function render(root, page) {
  if (page.world) {
    injectStyles(); root.classList.add('uto-root'); document.title = page.title || 'Labs | Utopia Models';
    root.style.cssText = 'height:100vh;overflow:hidden;overscroll-behavior:none;user-select:none';
    const w = sandLabsWorld({ title: page.worldTitle || 'Labs', host: root, intensity: 0.7,
      products: page.products.map((p) => ({ id: p.id, label: p.title, href: p.href, d: p.d })),
      nav: (page.nav || []).map((l) => ({ id: l.label.toLowerCase(), href: l.href, current: l.current })) });
    return { destroy() { w.destroy(); } };
  }
  return shell(root, page, [section(page.productsTitle || 'Labs', page.productsLead, ...(page.products || []).map((p) => sandCard({ ...p, cta: p.cta || 'Open' })))]);
}
