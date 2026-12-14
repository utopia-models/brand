// Eagle UI in Storybook: one story per component, rendered from the same examples as brand.utopiamodels.ai/eagle-ui/.
import '../packages/eagle-ui/src/eagle-ui.css';
import { examples } from '../packages/eagle-ui/docs/examples.js';
export default { title: 'Eagle UI', parameters: { docs: { description: { component: 'The components every Eagle surface uses (Eagle Eye web and app, Eagle Live, Agent Eagle, Eagle services). Web: `https://brand.utopiamodels.ai/v1/eagle-ui.css` + `eui-` classes or `@utopia-models/eagle-ui/react`; React Native: `@utopia-models/eagle-ui/native`. Docs: /eagle-ui/. No colour of its own: every value is a brand token.' } } } };
const story = (e) => ({ name: e.name, parameters: { docs: { description: { story: `${e.desc} Copied from ${e.geist}.` } } },
  render: () => { const d = document.createElement('div'); d.className = 'eui-root'; d.style.cssText = 'padding:32px;min-height:100vh'; d.innerHTML = e.html; return d; } });
export const Button = story(examples.find((e) => e.id === 'button'));
export const BadgeAndChip = story(examples.find((e) => e.id === 'badge'));
export const FilterAndSheet = story(examples.find((e) => e.id === 'filter'));
export const ListRow = story(examples.find((e) => e.id === 'row'));
export const StatAndCampaignCard = story(examples.find((e) => e.id === 'stat'));
export const PageHeader = story(examples.find((e) => e.id === 'header'));
export const NavAndTabs = story(examples.find((e) => e.id === 'nav'));
export const EmptyState = story(examples.find((e) => e.id === 'empty'));
export const Forms = story(examples.find((e) => e.id === 'forms'));
export const Table = story(examples.find((e) => e.id === 'table'));
export const TimelinePropertiesNote = story(examples.find((e) => e.id === 'timeline'));
