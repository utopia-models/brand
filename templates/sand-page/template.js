/* sand-page: a content page on the brand: sand backdrop, header, hero, sections, footer. Start every new Utopia page here.
   page.json: { title, nav[], hero{title,lead,actions[]}, sections[{title, lead, cards[] | table | image | command}], cta, legal } ("*word*" in a hero title is emphasis text, var(--uto-color-accent-text)). */
import { shell, contentSections } from '../shell.js';
export function render(root, page) { return shell(root, page, contentSections(page)); }
