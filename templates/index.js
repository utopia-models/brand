import * as home from './sand-home/template.js';
import * as page from './sand-page/template.js';
import * as pricing from './sand-pricing/template.js';
import * as labs from './sand-labs/template.js';
export const templates = { 'sand-home': home, 'sand-page': page, 'sand-pricing': pricing, 'sand-labs': labs };
/** renderPage('sand-page', pageJson, rootElement): the one call a consumer's main.js makes. Content is data; the design is not in the page repo. */
export function renderPage(name, page, root = document.body) {
  const t = templates[name]; if (!t) throw new Error(`unknown Utopia template: ${name}`);
  return t.render(root, page);
}
