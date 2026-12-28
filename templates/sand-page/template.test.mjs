// sand-page header mark (fleet#19105): page.logo = { src, alt } puts one <img class="uto-logo"> in .uto-brand (the image carries
// the product name, so no sandMark svg and no text); without page.logo the header keeps the Akhet svg and the brand text.
// Run: node --test templates/sand-page/template.test.mjs
// The engine is stubbed (no WebGL in node) and the vite-only `?inline` CSS import is served as an empty string, via loader hooks
// (copied from templates/sand-home/template.test.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

const hooks = `
export async function resolve(spec, ctx, next) {
  if (spec.endsWith('?inline')) return { url: 'stub:css', shortCircuit: true };
  if (spec === '@utopia-models/sand-engine') return { url: 'stub:engine', shortCircuit: true };
  return next(spec, ctx);
}
export async function load(url, ctx, next) {
  if (url === 'stub:css') return { format: 'module', source: 'export default ""', shortCircuit: true };
  if (url === 'stub:engine') return { format: 'module', shortCircuit: true,
    source: 'export function mountSandWorld(o){ return { destroy(){} }; }' };
  return next(url, ctx);
}`;
register('data:text/javascript,' + encodeURIComponent(hooks));

// a tiny DOM: just what the ui kit's h(), sandMark(), sandBackdrop() and the shell touch
class Node {
  constructor(tag) { this.tagName = tag?.toUpperCase(); this.nodeType = tag ? 1 : 3; this.children = []; this.attrs = {}; this.style = { setProperty() {} }; this.classList = { add() {} }; }
  setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'id') this.id = String(v); }
  set className(v) { this.attrs.class = v; } get className() { return this.attrs.class || ''; }
  append(...kids) { for (const k of kids) { k.parent = this; this.children.push(k); } }
  prepend(...kids) { for (const k of kids) k.parent = this; this.children.unshift(...kids); }
  appendChild(k) { this.append(k); return k; }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter((c) => c !== this); }
  replaceChildren() { this.children = []; }
  get textContent() { return this.nodeType === 3 ? this.data : this.children.map((c) => c.textContent).join(''); }
  set textContent(v) { this.children = [Object.assign(new Node(), { data: v })]; }
  all() { return this.children.flatMap((c) => [c, ...(c.all ? c.all() : [])]); }
  byClass(c) { return this.all().find((n) => (n.attrs?.class || '').split(' ').includes(c)) || null; }
}
globalThis.document = { head: new Node('head'), body: new Node('body'), title: '',
  createElement: (t) => new Node(t), createElementNS: (_ns, t) => new Node(t), createTextNode: (d) => Object.assign(new Node(), { data: d }) };
Object.assign(globalThis, { scrollY: 0, innerHeight: 800, addEventListener() {}, removeEventListener() {} });

const { render } = await import('./template.js');

test('sand-page with page.logo draws only the lockup image in .uto-brand', () => {
  const root = new Node('body');
  render(root, { title: 'Eagle Live', home: '/', logo: { src: '/lockup.svg', alt: 'Eagle Live' } });
  const brand = root.byClass('uto-brand');
  assert.ok(brand, '.uto-brand exists');
  assert.equal(brand.attrs.href, '/');
  assert.equal(brand.children.length, 1, 'one child: the image');
  const img = brand.children[0];
  assert.equal(img.tagName, 'IMG');
  assert.equal(img.className, 'uto-logo');
  assert.equal(img.attrs.src, '/lockup.svg');
  assert.equal(img.attrs.alt, 'Eagle Live');
  assert.equal(brand.all().some((n) => n.tagName === 'SVG'), false, 'no sandMark svg');
  assert.equal(brand.textContent, '', 'no brand text beside the image');
});

test('sand-page without page.logo keeps the Akhet svg and "Utopia Models"', () => {
  const root = new Node('body');
  render(root, { title: 'Page' });
  const brand = root.byClass('uto-brand');
  assert.deepEqual(brand.children.map((c) => c.tagName ?? '#text'), ['SVG', '#text']);
  assert.equal(brand.textContent, 'Utopia Models');
  assert.equal(brand.attrs.href, 'https://utopiamodels.ai');
  assert.equal(brand.byClass('uto-logo'), null);
});

// fleet#19180: .uto-hero:before bleeds 72px past the hero; without a clip on the page box every content page scrolled sideways at 390.
test('the page box clips the hero scrim sideways', async () => {
  const { readFileSync } = await import('node:fs');
  const css = readFileSync(new URL('../../packages/ui/src/ui.css', import.meta.url), 'utf8');
  assert.match(css, /\.uto-page\{[^}]*overflow-x:clip[^}]*\}/);
});

// fleet#19180: on ivory the sand drew a grey cloud and the pyramids; a page with its own art runs no sand at all.
test('page.art draws the mark once, decorative, and no canvas, scrim or sand line', async () => {
  const root = new Node('body');
  render(root, { title: 'Eagle Live', logo: { src: '/lockup.svg', alt: 'Eagle Live' }, art: { src: '/art.svg' }, hero: { title: 'T' } });
  const all = root.all(), art = all.filter((n) => n.className === 'uto-art');
  assert.equal(art.length, 1);
  assert.equal(art[0].attrs.src, '/art.svg');
  assert.equal(art[0].attrs.alt, '');
  assert.equal(all.some((n) => n.tagName === 'CANVAS' || /uto-world/.test(n.className || '')), false, 'no sand');
  assert.doesNotMatch(root.textContent, /Sand, magic particles/);
  assert.doesNotMatch(root.textContent, /false|undefined/, 'no stray value printed as text');
  const plain = new Node('body');
  render(plain, { title: 'Page', hero: { title: 'T' } });
  assert.equal(plain.all().some((n) => n.className === 'uto-art'), false);
  assert.match(plain.textContent, /Sand, magic particles/);
});
