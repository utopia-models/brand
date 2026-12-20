// sand-home headline (Epic 9, fleet#16580): renderPage("sand-home", {headline}) keeps the headline as a real text node (a visually
// hidden <h1>) and hands it to the engine as a 'head' word with no link; the footer row renders as plain links.
// Run: node --test templates/sand-home/template.test.mjs
// The engine is stubbed (no WebGL in node) and the vite-only `?inline` CSS import is served as an empty string, via loader hooks.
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
    source: 'export function mountSandWorld(o){ globalThis.__mounted = o; return { destroy(){} }; }' };
  return next(url, ctx);
}`;
register('data:text/javascript,' + encodeURIComponent(hooks));

// a tiny DOM: just what the ui kit's h() and the template touch
class Node {
  constructor(tag) { this.tagName = tag?.toUpperCase(); this.nodeType = tag ? 1 : 3; this.children = []; this.attrs = {}; this.style = {}; this.classList = { add() {} }; }
  setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'id') this.id = String(v); }
  set className(v) { this.attrs.class = v; } get className() { return this.attrs.class || ''; }
  append(...kids) { for (const k of kids) { k.parent = this; this.children.push(k); } }
  appendChild(k) { this.append(k); return k; }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter((c) => c !== this); }
  get textContent() { return this.nodeType === 3 ? this.data : this.children.map((c) => c.textContent).join(''); }
  set textContent(v) { this.children = [Object.assign(new Node(), { data: v })]; }
  all() { return this.children.flatMap((c) => [c, ...(c.all ? c.all() : [])]); }
  querySelector(sel) { return this.all().find((n) => sel.startsWith('#') ? n.id === sel.slice(1) : n.tagName === sel.toUpperCase()) || null; }
  querySelectorAll(sel) { return this.all().filter((n) => n.tagName === sel.toUpperCase()); }
}
globalThis.document = { head: new Node('head'), body: new Node('body'), title: '',
  createElement: (t) => new Node(t), createTextNode: (d) => Object.assign(new Node(), { data: d }) };

const { render } = await import('./template.js');

test('sand-home renders the headline "AI employees for your team" as a real text node', () => {
  const root = new Node('body');
  render(root, { title: 'Utopia Models', headline: 'AI employees for your team',
    words: [{ id: 'services', href: 'https://services.utopiamodels.ai' }, { id: 'learn', href: 'https://learn.utopiamodels.ai' }],
    footer: [{ label: 'open source', href: 'https://labs.utopiamodels.ai' }, { label: 'call', href: 'https://cal.com/utopiamodels/call' }] });
  const h1 = root.querySelector('h1');
  assert.ok(h1, 'an <h1> exists');
  assert.equal(h1.textContent, 'AI employees for your team');
  assert.equal(h1.className, 'uto-sr');
  assert.equal(h1.children[0].nodeType, 3, 'the headline is a text node');
  // the engine gets the headline first, as a 'head' word with no link element, then the two doors as links
  const words = globalThis.__mounted.words;
  assert.deepEqual(words.map((w) => [w.id, w.kind, !!w.el]), [['headline', 'head', false], ['services', undefined, true], ['learn', undefined, true]]);
  assert.equal(words[0].label, 'AI employees for your team');
  // footer: plain links
  const foot = root.querySelector('footer');
  assert.deepEqual(foot.children.map((a) => [a.textContent, a.attrs.href]),
    [['open source', 'https://labs.utopiamodels.ai'], ['call', 'https://cal.com/utopiamodels/call']]);
});

test('sand-home without a headline renders no <h1> and no head word', () => {
  const root = new Node('body');
  render(root, { words: [{ id: 'learn', href: 'https://learn.utopiamodels.ai' }] });
  assert.equal(root.querySelector('h1'), null);
  assert.equal(globalThis.__mounted.words.some((w) => w.kind === 'head'), false);
  assert.equal(root.querySelector('footer'), null);
});
