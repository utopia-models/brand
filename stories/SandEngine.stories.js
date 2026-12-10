import { sandNav } from '@utopia-models/ui';
export default { title: 'Sand engine/World', parameters: { docs: { description: { component: 'The particle engine extracted from the original utopiamodels.ai home: WebGL grains, the scene cycle, the Akhet mark with its turning sun, the guide light that follows the pointer, and nav words written in sand that are real links. Move the pointer; tap to write the words.' } } } };
const mount = (words, intensity = 1) => () => {
  const root = document.createElement('div'); root.style.cssText = 'position:relative;height:100vh;overflow:hidden;background:#0a0907';
  queueMicrotask(() => { sandNav({ words, host: root, intensity }); });
  return root;
};
export const Home = { render: mount([{ id: 'labs', href: '#labs' }, { id: 'learn', href: '#learn' }, { id: 'services', href: '#services' }, { id: 'company', href: '#company' }]) };
export const ThreeWords = { render: mount([{ id: 'live', href: '#live' }, { id: 'docs', href: '#docs' }, { id: 'services', href: '#services' }]) };
export const ContentIntensity = { name: 'Content intensity 0.4', render: mount([{ id: 'labs', href: '#labs' }, { id: 'learn', href: '#learn' }], 0.4) };
