/* sand-page: a content page on the brand: sand backdrop, header, hero, sections of cards, footer.
   page.json: { title, nav[], hero{title,lead,actions[]}, sections[{title, lead, cards[]}] } ("*word*" in a hero title is gold). */
import { sandCard } from '@utopia-models/ui';
import { shell, section } from '../shell.js';
export function render(root, page) {
  return shell(root, page, (page.sections || []).map((s) => section(s.title, s.lead, ...(s.cards || []).map(sandCard))));
}
