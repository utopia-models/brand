import { sandButton, sandCard, sandSnippet, injectStyles, h } from '@utopia-models/ui';
export default { title: 'UI', parameters: { docs: { description: { component: 'Vanilla DOM parts. `import { sandButton, sandCard, sandNav } from "https://brand.utopiamodels.ai/v1/sand.js"`.' } } } };
const stage = (...kids) => { injectStyles(); const d = h('div', { class: 'uto-root', style: 'padding:40px;display:flex;flex-wrap:wrap;gap:20px;min-height:100vh;align-items:flex-start' }, ...kids); return d; };
export const Button = { render: () => stage(sandButton({ label: 'Solid', href: '#' }), sandButton({ label: 'Outline', href: '#', variant: 'outline' }), sandButton({ label: 'Linen', href: '#', variant: 'linen' })) };
export const Card = { render: () => stage(sandCard({ meta: 'Product', title: 'Eagle Eye', body: 'Outbound and inbound, in one place.', href: '#', cta: 'Open' }), sandCard({ meta: 'Setup', title: 'Fleet Sprint', price: '$1,000', body: 'The build.', items: ['Agents wired to your tools', 'Live in days'], cta: 'Start', href: '#' }), sandCard({ meta: 'Monthly', title: 'Run', price: '$100', per: '/ mo', body: 'We keep it running.' })) };
export const Snippet = { render: () => stage(h('div', { style: 'width:min(720px,100%);display:flex;flex-direction:column;gap:20px' },
  sandSnippet({ label: 'bash', lang: 'bash', wrap: false, code: 'npm i @utopia-models/ui\nnpx wrangler deploy' }),
  sandSnippet({ label: 'Prompt', code: 'Read the repo, add a /health route that returns {"ok":true}, then run the tests and show me the output.' }))) };
