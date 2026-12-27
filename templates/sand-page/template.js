/* sand-page: a content page on the brand: sand backdrop, header, hero, sections, footer. Start every new Utopia page here.
   page.json: { title, logo{src,alt}?, nav[], hero{title,lead,actions[]}, sections[{title, lead, cards[] | table | image | command}], cta, legal } ("*word*" in a hero title is emphasis text, var(--uto-color-accent-text)).
   logo (optional): a lockup image that holds the product name; when set, the header link shows only <img class="uto-logo"> (32px tall, 26px under 520px) instead of the Akhet mark and brand text.
   art (optional) { src }: the product's mark, drawn large behind the hero; when set, the page runs no sand (for light pages, fleet#19180). */
import { shell, contentSections } from '../shell.js';
export function render(root, page) { return shell(root, page, contentSections(page)); }
