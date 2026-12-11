/* sand-home: the original utopiamodels.ai home. A full-screen sand world: the scene cycle, the Akhet mark with its turning sun,
   the guide light, and the nav words written in sand. page.json: { title, words: [{id, label?, href}] }. */
import { sandNav, injectStyles } from '@utopia-models/ui';
export function render(root, page) {
  injectStyles(); root.classList.add('uto-root'); document.title = page.title || 'Utopia Models';
  root.style.cssText = 'height:100vh;overflow:hidden;overscroll-behavior:none;user-select:none';
  const nav = sandNav({ words: page.words, host: root, intensity: 0.7 });
  return { destroy() { nav.destroy(); } };
}
