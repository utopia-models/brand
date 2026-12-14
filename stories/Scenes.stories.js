import { SHAPES, SCENE_NAMES } from '@utopia-models/scenes';
export default { title: 'Scenes', parameters: { docs: { description: { component: 'Each scene is a canvas draw function the engine samples into grains (silver everywhere but the utopiamodels.ai front page). Shown here as sampled grains, the way they land in the world.' } } } };
function grains(draw, n = 5200) {
  const src = document.createElement('canvas'); src.width = src.height = 400; const sx = src.getContext('2d', { willReadFrequently: true });
  sx.fillStyle = '#fff'; sx.strokeStyle = '#fff'; sx.lineJoin = 'round'; sx.lineCap = 'round'; draw(sx);
  const d = sx.getImageData(0, 0, 400, 400).data, cand = [];
  for (let y = 0; y < 400; y++) for (let x = 0; x < 400; x++) { const a = d[(y * 400 + x) * 4 + 3]; if (a > 12) cand.push([x, y, a / 255]); }
  const out = document.createElement('canvas'); out.width = out.height = 400; out.style.cssText = 'width:300px;height:300px;background:#0a0a0a;border-radius:12px;border:1px solid #ffffff24';
  const c = out.getContext('2d'); c.globalCompositeOperation = 'lighter';
  for (let k = 0, g = 0; k < n && g < n * 60; g++) { const p = cand[(Math.random() * cand.length) | 0]; if (Math.random() > p[2]) continue; k++;
    c.fillStyle = Math.random() < .25 ? 'rgba(255,255,255,.8)' : Math.random() < .5 ? 'rgba(237,237,237,.8)' : 'rgba(161,161,161,.8)'; c.fillRect(p[0] + Math.random() - .5, p[1] + Math.random() - .5, 1 + Math.random() * 1.6, 1 + Math.random() * 1.6); }
  return out;
}
const one = (i) => () => { const w = document.createElement('div'); w.style.cssText = 'padding:32px;color:#a1a1a1;font-family:Geist,system-ui,sans-serif'; w.append(grains(SHAPES[i])); const l = document.createElement('div'); l.textContent = SCENE_NAMES[i]; l.style.marginTop = '8px'; w.append(l); return w; };
export const Pyramid = { render: one(2) };
export const SunAndRays = { render: one(4) };
export const AkhetMark = { name: 'Akhet mark (two pyramids and the sun)', render: one(5) };
export const BuildersCord = { render: one(0) };
export const StepPyramid = { render: one(1) };
export const Giza = { render: one(3) };
export const All = { render: () => { const w = document.createElement('div'); w.style.cssText = 'padding:32px;display:flex;flex-wrap:wrap;gap:24px'; SHAPES.forEach((_, i) => w.append(one(i)())); return w; } };
