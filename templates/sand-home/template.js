/* sand-home: the original utopiamodels.ai home. A full-screen sand world: the scene cycle, the Akhet mark with its turning sun,
   the guide light, the headline and the nav words written in sand, and a small Geist footer row under the sand doors.
   page.json: { title, headline?, words: [{id, label?, href}], footer?: [{label, href}] }. The headline is drawn in sand and kept as
   real text in a visually hidden <h1> (crawlers and screen readers). Prior art: Lindy home (lindy.ai), one line saying what we do. */
import { sandNav, injectStyles, h } from '@utopia-models/ui';
export function render(root, page) {
  injectStyles(); root.classList.add('uto-root'); document.title = page.title || 'Utopia Models';
  root.style.cssText = 'height:100vh;overflow:hidden;overscroll-behavior:none;user-select:none';
  const nav = sandNav({ words: page.words, host: root, intensity: 0.7, headline: page.headline });
  const foot = page.footer?.length ? h('footer', { class: 'uto-home-foot' }, page.footer.map((f) => h('a', { href: f.href }, f.label))) : null;
  if (foot) root.append(foot);
  return { destroy() { nav.destroy(); foot?.remove(); } };
}
